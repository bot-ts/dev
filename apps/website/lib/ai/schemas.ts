import { z } from "zod"

export const elementTypes = [
  "command",
  "slash",
  "listener",
  "button",
  "cron",
  "table",
  "namespace",
] as const

// Records are not supported by structured outputs: columns and parameters are
// arrays, converted to the records expected by the CLI in lib/generation
const column = z.object({
  name: z.string().describe("snake_case column name"),
  category: z.enum(["primary", "data", "relation"]),
  type: z.enum([
    "string",
    "integer",
    "float",
    "boolean",
    "date",
    "json",
    "bigint",
  ]),
  required: z.boolean(),
  unique: z.boolean(),
  relatedTable: z.string().nullable().describe("only for relation columns"),
  relatedColumn: z.string().nullable().describe("only for relation columns"),
  deleteCascade: z.boolean(),
})

export const elementSchema = z.object({
  type: z.enum(elementTypes),
  name: z
    .string()
    .describe("kebab-case file name, for a listener a short category"),
  description: z.string().describe("short description shown to Discord users"),
  intent: z
    .string()
    .describe("precise specification of what the file has to implement"),
  uses: z
    .array(z.string())
    .describe(
      "paths of the tables, namespaces or buttons this file imports, e.g. src/tables/user.ts",
    ),
  event: z.string().nullable().describe("listener only: discord.js event"),
  once: z.boolean().describe("listener only"),
  channelType: z
    .enum(["all", "guild", "dm"])
    .nullable()
    .describe("command only"),
  botOwnerOnly: z.boolean().describe("command and slash only"),
  guildOnly: z.boolean().describe("slash only"),
  hasOptions: z
    .boolean()
    .describe("slash only: true if it declares options or subcommands"),
  buttonParams: z
    .array(
      z.object({
        name: z.string(),
        type: z.enum(["string", "number", "boolean"]),
      }),
    )
    .describe("button only: data carried by the button"),
  buttonLabel: z.string().nullable().describe("button only"),
  cronSchedule: z
    .enum(["minutely", "hourly", "daily", "weekly", "monthly", "yearly"])
    .nullable()
    .describe("cron only"),
  columns: z.array(column).describe("table only, includes the primary key"),
})

const dependency = z.object({
  name: z.string().describe("npm package name"),
  version: z.string().describe("semver range"),
})

const isForbidden = z
  .boolean()
  .describe("true only when the request breaks the rules of <safety>")

export const planSchema = z.object({
  isForbidden,
  name: z.string().describe("kebab-case bot name"),
  description: z.string(),
  prefix: z.string().describe("textual command prefix"),
  database: z
    .enum(["sqlite3", "pg", "mysql2"])
    .nullable()
    .describe("null when no table is needed"),
  elements: z.array(elementSchema),
  configChanges: z
    .string()
    .nullable()
    .describe(
      "changes to make in src/config.ts (intents, partials, env variables), or null",
    ),
  dependencies: z
    .array(dependency)
    .describe("extra npm packages, usually none"),
  summary: z.string().describe("what was built, for the user"),
})

export const changesSchema = z.object({
  isForbidden,
  summary: z.string().describe("what changes, for the user"),
  add: z.array(elementSchema).describe("new files to scaffold"),
  edit: z
    .array(
      z.object({
        path: z.string(),
        intent: z.string(),
        uses: z.array(z.string()),
      }),
    )
    .describe("existing files to rewrite"),
  delete: z.array(z.string()).describe("paths of files to remove"),
  dependencies: z.array(dependency),
})

export const fillSchema = z.object({
  path: z.string(),
  content: z.string().describe("the complete file content"),
})

export type PlannedElement = z.infer<typeof elementSchema>
export type BotPlan = z.infer<typeof planSchema>
export type ChangePlan = z.infer<typeof changesSchema>
