import { execFileSync } from "node:child_process"
import { createRequire } from "node:module"
import os from "node:os"
import ejs from "ejs"
import type { PackageJson } from "types-package-json"
import type { ProjectFs } from "./fs.js"

export type Runtime = "node" | "bun" | "deno"
export type PackageManager = "npm" | "yarn" | "pnpm" | "bun" | "deno"
export type DatabaseClient = "sqlite3" | "pg" | "mysql2"

export interface Engine {
  runtime: string
  packageManager: string
}

export interface DatabaseSettings {
  client: string | null
  host?: string
  port?: string
  password?: string
  user?: string
  database?: string
}

export interface Compatibility {
  templates: Record<string, string | Record<string, string>>
  components: Record<string, Record<string, string>>
}

export interface ConfigureOptions {
  name: string
  description?: string
  author?: string
  prefix?: string
  locale?: string
  engine: Engine
  database: DatabaseSettings
  env?: Record<string, string>
}

const DATABASE_CLIENTS = ["sqlite3", "mysql2", "pg"]

const DATABASE_ENV = {
  DB_HOST: "host",
  DB_PORT: "port",
  DB_USER: "user",
  DB_PASSWORD: "password",
  DB_DATABASE: "database",
} as const

const DEFAULT_GITIGNORE = [
  ".env",
  "/dist",
  "/data",
  "node_modules",
  "/.botts",
  "",
].join("\n")

export function capitalize(str: string) {
  return str[0].toUpperCase() + str.slice(1)
}

export function getDatabaseDriverName(packageJson: PackageJson) {
  if (packageJson?.dependencies?.pg) {
    return "pg"
  } else if (packageJson?.dependencies?.mysql2) {
    return "mysql2"
  } else if (packageJson?.dependencies?.sqlite3) {
    return "sqlite3"
  } else throw new Error("No database driver found in package.json")
}

export function readProjectFile(fs: ProjectFs, filepath: string) {
  const content = fs.read(filepath)

  if (content === undefined) {
    throw new Error(`Missing file "${filepath}" in the project`)
  }

  return content
}

export function readProjectJSON<T>(fs: ProjectFs, filepath: string): T {
  return JSON.parse(readProjectFile(fs, filepath))
}

export function writeProjectJSON(
  fs: ProjectFs,
  filepath: string,
  json: unknown,
) {
  fs.write(filepath, JSON.stringify(json, null, 2))
}

/**
 * Render a project template without HTML escaping, values are inserted as is.
 */
export function renderTemplate(
  fs: ProjectFs,
  name: string,
  data: Record<string, unknown>,
) {
  return ejs.compile(readProjectFile(fs, `templates/${name}.ejs`), {
    escape: (value: unknown) => String(value),
  })(data)
}

export function format(fs: ProjectFs, code: string) {
  let indentStyle = "tab"
  let indentWidth = 2

  try {
    const { formatter } = readProjectJSON<{
      formatter?: { indentStyle?: string; indentWidth?: number }
    }>(fs, "biome.json")
    indentStyle = formatter?.indentStyle ?? indentStyle
    indentWidth = formatter?.indentWidth ?? indentWidth
  } catch {}

  try {
    const biome = createRequire(import.meta.url).resolve(
      "@biomejs/biome/bin/biome",
    )

    return execFileSync(
      process.execPath,
      [
        biome,
        "format",
        "--stdin-file-path=file.ts",
        `--indent-style=${indentStyle}`,
        `--indent-width=${indentWidth}`,
        "--semicolons=as-needed",
        "--javascript-formatter-quote-style=double",
      ],
      {
        input: code,
        encoding: "utf8",
        cwd: os.tmpdir(),
        stdio: ["pipe", "pipe", "ignore"],
      },
    )
  } catch {
    return code
  }
}

export function setEnvLine(fs: ProjectFs, name: string, value: string) {
  const env = fs.read(".env") ?? ""
  const lines = env.split("\n").filter((line) => line.split("=")[0] !== name)
  const quote = value.includes('"') ? "'" : '"'

  if (lines.at(-1) === "") lines.pop()

  lines.push(`${name}=${quote}${value.replace(/[\r\n]/g, " ")}${quote}`)

  fs.write(".env", lines.join("\n"))
}

export function removeEnvLine(fs: ProjectFs, name: string) {
  const env = fs.read(".env")

  if (env === undefined) return

  fs.write(
    ".env",
    env
      .split("\n")
      .filter((line) => line.split("=")[0] !== name)
      .join("\n"),
  )
}

function writeDatabaseFile(fs: ProjectFs, client: string | null) {
  fs.write(
    "src/core/database.ts",
    format(fs, renderTemplate(fs, "database", { client })),
  )
}

function setDatabaseDependency(fs: ProjectFs, client: string | null) {
  const packageJson = readProjectJSON<PackageJson>(fs, "package.json")
  const dependencies: Record<string, string> = packageJson.dependencies ?? {}

  for (const name of DATABASE_CLIENTS) {
    if (name === client) dependencies[name] = "latest"
    else delete dependencies[name]
  }

  writeProjectJSON(fs, "package.json", { ...packageJson, dependencies })
}

export function applyDatabase(fs: ProjectFs, database: DatabaseSettings) {
  setDatabaseDependency(fs, database.client)
  writeDatabaseFile(fs, database.client)

  for (const [variable, key] of Object.entries(DATABASE_ENV)) {
    const value = database[key]

    if (!database.client) removeEnvLine(fs, variable)
    else if (value !== undefined) setEnvLine(fs, variable, value)
  }
}

export function removeDatabaseConfig(fs: ProjectFs) {
  setDatabaseDependency(fs, null)

  for (const variable of Object.keys(DATABASE_ENV)) removeEnvLine(fs, variable)

  if (fs.exists("src/core/database.ts")) writeDatabaseFile(fs, null)
}

export function readCompatibility(fs: ProjectFs) {
  return readProjectJSON<Compatibility>(fs, "compatibility.json")
}

/**
 * Generate package.json scripts from compatibility.json and return the compatibility json components.
 */
export function applyScripts(fs: ProjectFs, engine: Engine) {
  const { templates, components } = readCompatibility(fs)

  const replaceTags = (template: string) =>
    template.replace(/{([a-z-]+)}/g, (_, tag) => {
      if (!components[tag]) {
        throw new Error(
          `Tag "${tag}" not found in compatibility.json, please remove the tag from the file.`,
        )
      }

      return "node" in components[tag]
        ? components[tag][engine.runtime]
        : components[tag][engine.packageManager]
    })

  const scripts: Record<string, string> = {}

  for (const [key, value] of Object.entries(templates)) {
    scripts[key] = replaceTags(
      typeof value === "string"
        ? value
        : (value[engine.runtime] ?? value.default),
    )
  }

  const packageJson = readProjectJSON<PackageJson>(fs, "package.json")

  writeProjectJSON(fs, "package.json", {
    ...packageJson,
    scripts: { ...packageJson.scripts, ...scripts },
  })

  return components
}

export function applyDocker(
  fs: ProjectFs,
  config: Engine & { client?: string | null },
) {
  let client = config.client

  if (client === undefined) {
    try {
      client = getDatabaseDriverName(readProjectJSON(fs, "package.json"))
    } catch {
      client = null
    }
  }

  // the compose template names the MySQL service "mysql"
  const data = { ...config, client: client === "mysql2" ? "mysql" : client }

  fs.write(
    "Dockerfile",
    renderTemplate(fs, "dockerfile", {
      ...data,
      client,
      lockfile:
        readCompatibility(fs).components.lockfile[config.packageManager],
    }),
  )
  fs.write("docker-compose.yml", renderTemplate(fs, "compose", data))
}

export function applyWorkflow(fs: ProjectFs, engine: Engine) {
  fs.write(
    ".github/workflows/tests.yml",
    renderTemplate(fs, "workflow", { ...engine }),
  )
}

/**
 * Everything needed to switch the engine of a project, except installing the dependencies.
 */
export function applyEngine(
  fs: ProjectFs,
  engine: Engine,
  options: { setupDocker?: boolean },
) {
  setEnvLine(fs, "RUNTIME", engine.runtime)
  setEnvLine(fs, "PACKAGE_MANAGER", engine.packageManager)

  for (const lockfile of Object.values(
    readCompatibility(fs).components.lockfile,
  )) {
    fs.remove(lockfile)
  }

  applyWorkflow(fs, engine)
  if (options.setupDocker) applyDocker(fs, engine)

  return applyScripts(fs, engine)
}

/**
 * Turn a freshly copied template into a bot project, except installing the dependencies.
 */
export function configureProject(fs: ProjectFs, options: ConfigureOptions) {
  const { engine, database } = options
  const lockfile =
    readCompatibility(fs).components.lockfile[engine.packageManager]

  if (!lockfile) {
    throw new Error(`Invalid package manager: "${engine.packageManager}"`)
  }

  const lockfileContent = fs.read(`lockfiles/${lockfile}`)

  fs.write(".env", "")

  const env = {
    BOT_MODE: "development",
    BOT_PREFIX: options.prefix ?? ".",
    BOT_LOCALE: options.locale ?? "en",
    BOT_NAME: options.name,
    BOT_TOKEN: "",
    BOT_ID: "",
    BOT_OWNER: "",
    ...options.env,
  }

  for (const [name, value] of Object.entries(env)) setEnvLine(fs, name, value)

  applyDatabase(fs, database)
  const components = applyEngine(fs, engine, { setupDocker: true })

  if (lockfileContent !== undefined) fs.write(lockfile, lockfileContent)
  fs.remove("lockfiles")

  const packageJson = readProjectJSON<PackageJson>(fs, "package.json")

  writeProjectJSON(fs, "package.json", {
    ...packageJson,
    name: options.name,
    description: options.description ?? "",
    author: options.author ?? "",
  })

  // npm does not publish .gitignore files
  if (!fs.exists(".gitignore")) fs.write(".gitignore", DEFAULT_GITIGNORE)

  return components
}
