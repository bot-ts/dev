import type * as orm from "@ghom/orm"
import database from "./database.js"

const pending = new Map<string, Promise<unknown>>()

/**
 * Create a table owned by the core, after the database initialization. <br>
 * Returns false if there is no database.
 */
export async function ensureTable(
  table: orm.Table<any, any>,
): Promise<boolean> {
  if (!database.isConnected) return false

  const { name } = table.options

  if (!database.hasCachedTable(name)) {
    let creation = pending.get(name)

    if (!creation) {
      creation = table
        .make(database)
        .then(() => database.handler?.elements.set(name, table))
        .finally(() => pending.delete(name))

      pending.set(name, creation)
    }

    await creation
  }

  return true
}
