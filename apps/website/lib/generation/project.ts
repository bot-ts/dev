import path from "node:path"
import { createProject } from "@ghom/bot.ts-cli"
import type { ProjectFile } from "@/lib/files"
import { formatFile } from "@/lib/generation/format"

export type Runtime = "node" | "bun" | "deno"
export type PackageManager = "npm" | "yarn" | "pnpm" | "bun" | "deno"
export type Database = "sqlite3" | "pg" | "mysql2"

export interface BotOptions {
  runtime: Runtime
  packageManager: PackageManager
  /** "auto" picks sqlite3 only when the bot needs tables */
  database: Database | "auto"
  /** left to the model when absent */
  prefix?: string
}

// ignored by the tracer: the files are listed in outputFileTracingIncludes
export const templatePath = () =>
  path.join(/*turbopackIgnore: true*/ process.cwd(), "../framework")

export function toKebabCase(value: string, fallback = "bot") {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "-")
    .replace(/^[^a-z]+/, "")
    .replace(/[-_]+$/, "")
    .slice(0, 40)

  return slug || fallback
}

export async function createBaseProject(
  options: Omit<BotOptions, "database"> & {
    name: string
    description?: string
    database: Database | "auto" | null
  },
) {
  const files = await createProject({
    name: toKebabCase(options.name),
    description: options.description,
    prefix: options.prefix,
    runtime: options.runtime,
    packageManager: options.packageManager,
    database: { client: options.database === "auto" ? null : options.database },
    template: { type: "local", path: templatePath() },
  })

  // the formatter of the CLI is not part of the deployed functions, and these
  // are the files it rewrites
  return Promise.all(
    files.map(async (file) =>
      ["package.json", "src/core/database.ts"].includes(file.path)
        ? {
            path: file.path,
            content: await formatFile(file.path, file.content),
          }
        : file,
    ),
  )
}

export const toMap = (files: ProjectFile[]) =>
  new Map(files.map((file) => [file.path, file.content]))

export const fromMap = (files: Map<string, string>): ProjectFile[] =>
  [...files]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, content]) => ({ path, content }))

export function readPackageJson(files: Map<string, string>) {
  try {
    const parsed = JSON.parse(files.get("package.json") ?? "{}")
    return parsed as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
  } catch {
    return {}
  }
}

function detectOptions(files: ProjectFile[]) {
  const map = toMap(files)
  const dependencies = readPackageJson(map).dependencies ?? {}
  const database = (["sqlite3", "pg", "mysql2"] as const).find(
    (name) => dependencies[name],
  )

  return { database: database ?? null }
}

/**
 * Replace the sources of a stored project with the ones of a local bot. The rest
 * of the project (templates, configuration files) is kept, or created from the
 * template for a bot which was never generated here.
 */
export async function importFiles(
  stored: ProjectFile[],
  incoming: ProjectFile[],
  bot: { name: string; runtime: Runtime; packageManager: PackageManager },
): Promise<ProjectFile[]> {
  const base = stored.length
    ? stored
    : await createBaseProject({ ...bot, ...detectOptions(incoming) })

  const replacesSources = incoming.some((file) => file.path.startsWith("src/"))
  const result = new Map(
    base
      .filter((file) => !(replacesSources && file.path.startsWith("src/")))
      .map((file) => [file.path, file.content]),
  )

  // the dashboard only sends the sources, the database setup lives in src/core
  const coreDatabase = base.find((file) => file.path === "src/core/database.ts")
  if (coreDatabase) result.set(coreDatabase.path, coreDatabase.content)

  for (const file of incoming) result.set(file.path, file.content)

  return fromMap(result)
}
