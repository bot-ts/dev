import type * as orm from "@ghom/orm"
import database from "../../database.js"
import { HttpError, type Route } from "../http.js"

const MAX_PAGE_SIZE = 200

export interface DbColumn {
  name: string
  type: string
  primary: boolean
  nullable: boolean
}

type Row = Record<string, unknown>

function findTable(name: string): orm.Table<any, any> {
  const table = database.cachedTables.find((item) => item.options.name === name)

  if (!database.isConnected || !table) throw new HttpError(404, "Unknown table")

  return table
}

async function primaryKeys(name: string): Promise<string[]> {
  const client = database.client
  const keys = await database.clientBasedOperation<Promise<string[]>>({
    sqlite3: async () => {
      const columns: { name: string; pk: number }[] = await client.raw(
        "PRAGMA table_info(??)",
        [name],
      )
      return columns
        .filter((column) => column.pk > 0)
        .map((column) => column.name)
    },
    pg: async () => {
      const result: { rows: { name: string }[] } = await client.raw(
        `select a.attname as name from pg_index i
        join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
        where i.indrelid = to_regclass(quote_ident(?)) and i.indisprimary`,
        [name],
      )
      return result.rows.map((column) => column.name)
    },
    mysql2: async () => {
      const [rows]: { Column_name: string }[][] = await client.raw(
        "SHOW KEYS FROM ?? WHERE Key_name = 'PRIMARY'",
        [name],
      )
      return rows.map((key) => key.Column_name)
    },
  })

  return keys ?? []
}

async function describeColumns(name: string): Promise<DbColumn[]> {
  const info = await database.client(name).columnInfo()
  const primary = await primaryKeys(name)

  return Object.entries(info).map(([column, { type, nullable }]) => ({
    name: column,
    type,
    primary: primary.includes(column),
    nullable: nullable && !primary.includes(column),
  }))
}

const isObject = (value: unknown): value is Row =>
  !!value && typeof value === "object" && !Array.isArray(value)

const isScalar = (value: unknown) =>
  value === null || ["string", "number", "boolean"].includes(typeof value)

/**
 * The condition must contain exactly the primary key of the table
 */
function checkWhere(where: unknown, columns: DbColumn[]): Row {
  const primary = columns.filter((column) => column.primary)

  if (!primary.length)
    throw new HttpError(400, "This table has no primary key, it is read only")

  if (
    !isObject(where) ||
    Object.keys(where).length !== primary.length ||
    !primary.every(
      ({ name }) =>
        Object.hasOwn(where, name) &&
        where[name] !== null &&
        isScalar(where[name]),
    )
  )
    throw new HttpError(
      400,
      `'where' must contain the primary key: ${primary.map((c) => c.name).join(", ")}`,
    )

  return where
}

export const databaseRoutes: Route[] = [
  {
    method: "GET",
    path: "/api/db/tables",
    async handler() {
      if (!database.isConnected) return []

      return Promise.all(
        database.cachedTables.map(async (table) => ({
          name: table.options.name,
          description: table.options.description ?? "",
          columns: await describeColumns(table.options.name),
          count: await table.count(),
        })),
      )
    },
  },
  {
    method: "GET",
    path: "/api/db/tables/:name",
    async handler({ params, query }) {
      const table = findTable(params.name)
      const columns = await describeColumns(params.name)

      const page = Math.max(1, Math.trunc(Number(query.get("page"))) || 1)
      const pageSize = Math.min(
        MAX_PAGE_SIZE,
        Math.max(1, Math.trunc(Number(query.get("pageSize"))) || 25),
      )

      const request = database
        .client<Row>(params.name)
        .select("*")
        .limit(pageSize)
        .offset((page - 1) * pageSize)

      const orderBy = query.get("orderBy")

      if (orderBy) {
        const [column, direction = "asc"] = orderBy.split(":")

        if (
          !columns.some((item) => item.name === column) ||
          !["asc", "desc"].includes(direction)
        )
          throw new HttpError(400, "Invalid orderBy")

        request.orderBy(column, direction)
      } else {
        const key = columns.find((column) => column.primary)
        if (key) request.orderBy(key.name)
      }

      return {
        rows: await request,
        total: await table.count(),
        page,
        pageSize,
      }
    },
  },
  {
    method: "PATCH",
    path: "/api/db/tables/:name/rows",
    async handler({ params, body }) {
      findTable(params.name)

      const columns = await describeColumns(params.name)
      const { where, values } = await body<{
        where?: unknown
        values?: unknown
      }>()
      const condition = checkWhere(where, columns)

      if (
        !isObject(values) ||
        !Object.keys(values).length ||
        !Object.keys(values).every((key) =>
          columns.some((column) => column.name === key),
        )
      )
        throw new HttpError(400, "'values' must only contain known columns")

      const update = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [
          key,
          isScalar(value) ? value : JSON.stringify(value),
        ]),
      )

      const count = await database
        .client<Row>(params.name)
        .where(condition)
        .update(update)

      if (!count) throw new HttpError(404, "Row not found")

      database.cache.invalidate()

      return { ok: true }
    },
  },
  {
    method: "DELETE",
    path: "/api/db/tables/:name/rows",
    async handler({ params, body }) {
      findTable(params.name)

      const columns = await describeColumns(params.name)
      const { where } = await body<{ where?: unknown }>()

      const count = await database
        .client<Row>(params.name)
        .where(checkWhere(where, columns))
        .delete()

      if (!count) throw new HttpError(404, "Row not found")

      database.cache.invalidate()

      return { ok: true }
    },
  },
]
