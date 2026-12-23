import path from "node:path"
import type { PackageJson } from "types-package-json"
import events from "./events.json"
import type { ProjectFs } from "./fs.js"
import {
  capitalize,
  format,
  getDatabaseDriverName,
  readProjectJSON,
  renderTemplate,
  writeProjectJSON,
} from "./project.js"

export type ElementType =
  | "command"
  | "slash"
  | "listener"
  | "button"
  | "cron"
  | "table"
  | "namespace"

export interface AddElementOptions {
  type: ElementType
  name: string
  description?: string
  params?: Record<string, unknown>
}

export interface ElementInfo {
  type: ElementType
  name: string
  path: string
}

export const ELEMENT_DIRECTORIES: Record<ElementType, string> = {
  command: "src/commands",
  slash: "src/slash",
  listener: "src/listeners",
  button: "src/buttons",
  cron: "src/cron",
  table: "src/tables",
  namespace: "src/namespaces",
}

export const COLUMN_TYPES = [
  "string",
  "integer",
  "float",
  "boolean",
  "date",
  "json",
  "bigint",
] as const

export type ColumnType = (typeof COLUMN_TYPES)[number]

export interface Column {
  category?: "data" | "relation" | "primary"
  typeFn?: ColumnType
  required?: boolean
  unique?: boolean
  auto?: boolean
  tableName?: string
  tableColumn?: string
  deleteCascade?: boolean
}

export const EVENTS: Record<string, string | string[]> = events

const NAME_PATTERN = /^[a-z][a-zA-Z0-9_-]*$/
const COLUMN_PATTERN = /^[a-z][a-z0-9_]*$/
const PARAM_PATTERN = /^[a-zA-Z_][a-zA-Z0-9_]*\??$/

function assertMatch(value: string, pattern: RegExp, label: string) {
  if (!pattern.test(value)) throw new Error(`Invalid ${label}: "${value}"`)
  return value
}

/** Escape a text to be inserted between quotes in the generated code */
function escapeText(value: unknown) {
  return JSON.stringify(String(value ?? "")).slice(1, -1)
}

function toPascalCase(name: string) {
  return name.split(/[-_]/).filter(Boolean).map(capitalize).join("")
}

function resolveListener(options: AddElementOptions) {
  const params = options.params ?? {}
  const [first, second] = options.name.split(".")
  const event = String(
    params.event ?? second ?? (Object.hasOwn(EVENTS, first) ? first : ""),
  )

  if (!Object.hasOwn(EVENTS, event)) {
    throw new Error(
      `Unknown or missing listener event "${event}", set it with the "event" parameter`,
    )
  }

  const category = String(params.category ?? (first === event ? "" : first))

  if (category) assertMatch(category, NAME_PATTERN, "listener category")

  return { event, category }
}

function resolveColumns(input: unknown) {
  const columns = (input ?? { id: { category: "primary" } }) as Record<
    string,
    Column
  >

  return Object.fromEntries(
    Object.entries(columns).map(([name, column]) => {
      assertMatch(name, COLUMN_PATTERN, "column name")

      const category = column.category ?? "data"
      const typeFn =
        column.typeFn ?? (category === "data" ? "string" : "integer")

      if (!COLUMN_TYPES.includes(typeFn)) {
        throw new Error(`Invalid column type: "${typeFn}"`)
      }

      if (category === "relation") {
        assertMatch(column.tableName ?? "", NAME_PATTERN, "related table")
        assertMatch(column.tableColumn ?? "", COLUMN_PATTERN, "related column")
      }

      return [
        name,
        {
          ...column,
          category,
          typeFn,
          auto: category === "primary" && (column.auto ?? !column.typeFn),
        },
      ]
    }),
  )
}

function buildElement(fs: ProjectFs, options: AddElementOptions) {
  const { type, name } = options
  const params = options.params ?? {}
  // Discord refuses to register a slash command without description
  const description = escapeText(
    options.description?.trim() ||
      `The ${name} ${type === "slash" ? "slash command" : type}`,
  )

  switch (type) {
    case "command": {
      const channelType = String(params.channelType ?? "all")

      if (!["all", "dm", "guild"].includes(channelType)) {
        throw new Error(`Invalid channel type: "${channelType}"`)
      }

      return {
        data: {
          name,
          description,
          channelType,
          botOwnerOnly: Boolean(params.botOwnerOnly),
        },
      }
    }
    case "slash":
      return {
        data: {
          name,
          description,
          guildOnly: Boolean(params.guildOnly),
          botOwnerOnly: Boolean(params.botOwnerOnly),
          withSubs: Boolean(params.withSubs),
        },
      }
    case "listener": {
      const { event } = resolveListener(options)
      const args = EVENTS[event]

      return {
        data: {
          event,
          once: Boolean(params.once),
          description,
          args: Array.isArray(args) ? args : [args],
        },
      }
    }
    case "button": {
      const buttonParams = (params.params ?? {}) as Record<string, string>

      for (const [key, value] of Object.entries(buttonParams)) {
        assertMatch(key, PARAM_PATTERN, "button parameter name")
        assertMatch(value, /^(string|number|boolean)$/, "parameter type")
      }

      return {
        data: {
          name,
          Name: toPascalCase(name),
          description,
          params: buttonParams,
          label: escapeText(params.label ?? name),
        },
      }
    }
    case "cron":
      return {
        data: {
          name,
          Name: toPascalCase(name),
          description,
          scheduleType: JSON.stringify(params.schedule ?? "daily"),
        },
      }
    case "table": {
      try {
        getDatabaseDriverName(readProjectJSON(fs, "package.json"))
      } catch {
        throw new Error(
          "No database is configured. Please run `bot config database` first.",
        )
      }

      return {
        data: {
          name,
          Name: toPascalCase(name),
          description,
          priority: Number(params.priority ?? 0),
          columns: resolveColumns(params.columns),
        },
      }
    }
    case "namespace":
      return {
        data: { importCore: Boolean(params.importCore) },
      }
    default:
      throw new Error(`Unknown element type: "${type}"`)
  }
}

function addNamespaceImport(fs: ProjectFs) {
  const packageJson = readProjectJSON<
    PackageJson & { imports?: Record<string, string[]> }
  >(fs, "package.json")

  if (packageJson.imports?.["#namespaces/*"]) return false

  writeProjectJSON(fs, "package.json", {
    ...packageJson,
    imports: {
      ...packageJson.imports,
      "#namespaces/*": ["./src/namespaces/*.ts", "./dist/namespaces/*.js"],
    },
  })

  return true
}

export function elementPath(options: AddElementOptions) {
  assertMatch(
    options.name,
    options.type === "listener" ? /^[a-zA-Z0-9_.-]+$/ : NAME_PATTERN,
    "element name",
  )

  if (!Object.hasOwn(ELEMENT_DIRECTORIES, options.type)) {
    throw new Error(`Unknown element type: "${options.type}"`)
  }

  if (options.type !== "listener") {
    return path.posix.join(
      ELEMENT_DIRECTORIES[options.type],
      `${options.name}.ts`,
    )
  }

  const { event, category } = resolveListener(options)

  return path.posix.join(
    ELEMENT_DIRECTORIES.listener,
    `${[category, event].filter(Boolean).join(".")}.ts`,
  )
}

export function addElementToFs(
  fs: ProjectFs,
  options: AddElementOptions & { overwrite?: boolean },
) {
  const target = elementPath(options)
  const exists = fs.exists(target)

  if (exists && !options.overwrite) {
    throw new Error(`The file "${target}" already exists`)
  }

  const { data } = buildElement(fs, options)

  fs.write(target, format(fs, renderTemplate(fs, options.type, data)))

  const created = exists ? [] : [target]
  const modified = exists ? [target] : []

  if (options.type === "namespace" && addNamespaceImport(fs)) {
    modified.push("package.json")
  }

  return { created, modified }
}

export function listElementsFromFs(fs: ProjectFs): ElementInfo[] {
  return (Object.keys(ELEMENT_DIRECTORIES) as ElementType[]).flatMap((type) =>
    fs
      .list(ELEMENT_DIRECTORIES[type])
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
      .map((file) => ({
        type,
        name: path.posix.basename(file, ".ts").replace(/\.native$/, ""),
        path: file,
      })),
  )
}
