#!/usr/bin/env node

import { execSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import url from "node:url"
import util from "node:util"
import { input, password, select } from "@inquirer/prompts"
import loading from "loading-cli"
import type { PackageJson } from "types-package-json"
import { DiskFs } from "./fs.js"
import {
  applyDatabase,
  applyEngine,
  type DatabaseSettings,
  type Engine,
  removeDatabaseConfig,
} from "./project.js"

const dirname = path.dirname(url.fileURLToPath(import.meta.url))

export { capitalize, getDatabaseDriverName } from "./project.js"

export const root = (...segments: string[]) =>
  path.join(dirname, "..", ...segments)

export const cwd = (...segments: string[]) =>
  path.join(process.cwd(), ...segments)

export function inputName(
  message: string,
  options?: {
    defaultValue?: string
    kebabCase?: boolean
    main?: boolean
    column?: boolean
  },
) {
  return input({
    message: `${message} ${util.styleText(
      "gray",
      options?.column
        ? "(in snake_case)"
        : options?.main
          ? "(used as directory/package.json name)"
          : "(used as filename)",
    )}`,
    required: true,
    default: options?.defaultValue,
    validate: (value) =>
      options?.column
        ? /^[a-z]+[a-z0-9_]*$/.test(value) || "Must be in snake_case"
        : options?.kebabCase
          ? /^[a-z]+[a-z0-9-]*$/.test(value) || "Must be in kebab-case"
          : /^[a-z]+[a-zA-Z0-9]*$/.test(value) || "Must be in camelCase",
  })
}

export function isNodeLikeProject(projectPath = cwd()): boolean {
  return fs.existsSync(path.join(projectPath, "package.json"))
}

export function isBotTsProject(silent?: boolean): boolean {
  let packageJson: PackageJson

  try {
    packageJson = readJSON<PackageJson>(cwd("package.json"))
  } catch {
    if (!silent)
      console.error(
        util.styleText(
          "red",
          'You should only use this command at the root of a "bot.ts" project',
        ),
      )
    return false
  }

  if (!Object.hasOwn(packageJson.devDependencies ?? {}, "@ghom/bot.ts-cli")) {
    if (!silent)
      console.error(
        util.styleText(
          "red",
          'This project does not seem to be a "bot.ts" project',
        ),
      )
    return false
  }

  return fs.existsSync(cwd("compatibility.json"))
}

export function readJSON<T>(srcPath: string): T {
  return JSON.parse(fs.readFileSync(srcPath, "utf8"))
}

export function writeJSON(destPath: string, json: any) {
  fs.writeFileSync(destPath, JSON.stringify(json, null, 2), "utf8")
}

export async function loader(
  start: string,
  callback: () => unknown,
  end: string,
) {
  const time = Date.now()
  const load = loading({
    text: util.styleText("bold", start),
    interval: 150,
    color: "white",
    frames: ["◐", "◓", "◑", "◒"],
  }).start()
  await callback()
  load.succeed(
    `${util.styleText("bold", end)} ${util.styleText(
      "gray",
      `${Date.now() - time}ms`,
    )}`,
  )
}

export async function promptDatabase(options?: { client?: string }) {
  const choices = [
    { value: "sqlite3", name: "SQLite" },
    { value: "pg", name: "PostgreSQL" },
    { value: "mysql2", name: "MySQL" },
  ]

  let client: string

  if (options?.client) {
    client = options.client
  } else {
    client = await select({
      message: "Select the database client",
      choices,
      default: "sqlite3",
    })
  }

  if (!choices.some((choice) => choice.value === client)) {
    throw new Error(`Invalid database client: "${client}"`)
  }

  const database: {
    host?: string
    port?: string
    password?: string
    user?: string
    database?: string
  } = {}

  if (client !== "sqlite3" && !options?.client) {
    database.host = await input({
      message: "Enter the database host",
      default: "127.0.0.1",
    })

    database.port = await input({
      message: "Enter the database port",
      default: client === "pg" ? "5432" : "3306",
    })

    database.user = await input({
      message: "Enter the database user",
      default: client === "pg" ? "postgres" : "root",
    })

    database.password = await password({
      message: "Enter the database password",
    })

    database.database = await input({
      message: "Enter the database/schema name",
      default: client === "pg" ? "postgres" : undefined,
      required: client !== "pg",
    })
  }

  return { database, client }
}

export async function promptEngine() {
  const runtime = await select({
    message: "Select the JavaScript runtime",
    choices: [
      { value: "node", name: "Node.js" },
      { value: "deno", name: "Deno" },
      { value: "bun", name: "Bun (recommended)" },
    ],
    default: "node",
  })

  const list = ["npm", "yarn", "pnpm"]

  if (runtime !== "node") list.unshift(runtime)

  const packageManager = await select({
    message: "Select the package manager",
    choices: list.map((pm, index) => ({
      value: pm,
      name: index === 0 ? `${pm} (recommended)` : pm,
    })),
    default: list[0],
  })

  return { runtime, packageManager }
}

export async function setupDatabase(
  database: DatabaseSettings,
  projectPath = cwd(),
) {
  applyDatabase(new DiskFs(projectPath), database)
}

export async function removeDatabase(projectPath = cwd()) {
  removeDatabaseConfig(new DiskFs(projectPath))
}

export function getExistingTables(projectPath = cwd()): string[] {
  const tablesDir = path.join(projectPath, "src", "tables")

  if (!fs.existsSync(tablesDir)) {
    return []
  }

  return fs
    .readdirSync(tablesDir)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.replace(".ts", ""))
}

// --- Module management utilities ---

export interface ModulesConfig {
  keepDependencies: string[]
  modules: Record<string, boolean>
}

interface ModuleManifest {
  name?: string
  description?: string
  dependencies?: Record<string, string>
}

export function modulesConfigPath(): string {
  return cwd("modules.json")
}

export function modulePath(name: string): string {
  return cwd("src", "modules", name)
}

export function readModulesConfig(): ModulesConfig {
  const configPath = modulesConfigPath()
  if (!fs.existsSync(configPath)) return { keepDependencies: [], modules: {} }
  return readJSON(configPath)
}

export function writeModulesConfig(config: ModulesConfig) {
  writeJSON(modulesConfigPath(), config)
}

export function getModuleNames(filter?: "enabled" | "disabled"): string[] {
  const { modules } = readModulesConfig()
  const entries = Object.entries(modules)
  if (filter === "enabled") return entries.filter(([, v]) => v).map(([n]) => n)
  if (filter === "disabled")
    return entries.filter(([, v]) => !v).map(([n]) => n)
  return entries.map(([n]) => n)
}

export function getInstalledModuleNames(): string[] {
  const modulesDir = cwd("src", "modules")
  if (!fs.existsSync(modulesDir)) return []
  return fs
    .readdirSync(modulesDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
}

/**
 * Collect dependencies declared by other modules.
 * Returns two sets: deps from enabled modules, and deps from all modules.
 */
function collectOtherModuleDeps(config: ModulesConfig, excludeName: string) {
  const enabledDeps = new Set<string>()
  const allDeps = new Set<string>()

  for (const [modName, enabled] of Object.entries(config.modules)) {
    if (modName === excludeName) continue
    const jsonPath = path.join(modulePath(modName), "module.json")
    if (!fs.existsSync(jsonPath)) continue
    const manifest = readJSON<ModuleManifest>(jsonPath)
    if (!manifest.dependencies) continue
    for (const dep of Object.keys(manifest.dependencies)) {
      allDeps.add(dep)
      if (enabled) enabledDeps.add(dep)
    }
  }

  return { enabledDeps, allDeps }
}

export function enableModule(name: string) {
  const config = readModulesConfig()
  config.modules[name] = true
  writeModulesConfig(config)
  installModuleDeps(name)
  console.log(
    `Module ${util.styleText("magentaBright", name)} has been ${util.styleText(
      "greenBright",
      "enabled",
    )}`,
  )
}

export function disableModule(name: string) {
  uninstallModuleDeps(name)
  const config = readModulesConfig()
  config.modules[name] = false
  writeModulesConfig(config)
  console.log(
    `Module ${util.styleText("magentaBright", name)} has been ${util.styleText(
      "yellowBright",
      "disabled",
    )}`,
  )
}

export function removeModule(name: string, options?: { skipDeps?: boolean }) {
  if (!options?.skipDeps) uninstallModuleDeps(name)
  const dir = modulePath(name)
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  const config = readModulesConfig()
  delete config.modules[name]
  writeModulesConfig(config)
  console.log(
    `Module ${util.styleText("magentaBright", name)} has been ${util.styleText(
      "redBright",
      "removed",
    )}`,
  )
}

export function installModuleDeps(name: string) {
  const jsonPath = path.join(modulePath(name), "module.json")
  if (!fs.existsSync(jsonPath)) return

  const manifest = readJSON<ModuleManifest>(jsonPath)
  if (!manifest.dependencies || Object.keys(manifest.dependencies).length === 0)
    return

  const packageJson = readJSON<PackageJson>(cwd("package.json"))
  if (!packageJson.dependencies) packageJson.dependencies = {}

  const config = readModulesConfig()
  let addedDeps = false
  let configChanged = false

  for (const [dep, version] of Object.entries(manifest.dependencies)) {
    if (packageJson.dependencies[dep]) {
      if (!config.keepDependencies.includes(dep)) {
        config.keepDependencies.push(dep)
        configChanged = true
      }
    } else {
      packageJson.dependencies[dep] = version
      addedDeps = true
      console.log(
        `  Added dependency ${util.styleText("cyanBright", dep)}@${version}`,
      )
    }
  }

  if (configChanged) writeModulesConfig(config)

  if (addedDeps) {
    writeJSON(cwd("package.json"), packageJson)
    console.log(
      util.styleText(
        "gray",
        "  Run your package manager install to fetch new dependencies",
      ),
    )
  }
}

export function uninstallModuleDeps(name: string) {
  const jsonPath = path.join(modulePath(name), "module.json")
  if (!fs.existsSync(jsonPath)) return

  const manifest = readJSON<ModuleManifest>(jsonPath)
  if (!manifest.dependencies || Object.keys(manifest.dependencies).length === 0)
    return

  const config = readModulesConfig()
  const { enabledDeps, allDeps } = collectOtherModuleDeps(config, name)

  const packageJson = readJSON<PackageJson>(cwd("package.json"))
  if (!packageJson.dependencies) return

  let removed = false
  for (const dep of Object.keys(manifest.dependencies)) {
    if (config.keepDependencies.includes(dep)) continue
    if (enabledDeps.has(dep)) continue
    if (!packageJson.dependencies[dep]) continue

    delete packageJson.dependencies[dep]
    removed = true
    console.log(`  Removed dependency ${util.styleText("cyanBright", dep)}`)
  }

  if (removed) {
    writeJSON(cwd("package.json"), packageJson)
    console.log(
      util.styleText("gray", "  Run your package manager install to clean up"),
    )
  }

  // Clean up keepDependencies no longer referenced by any module
  const cleaned = config.keepDependencies.filter((dep) => allDeps.has(dep))
  if (cleaned.length !== config.keepDependencies.length) {
    config.keepDependencies = cleaned
    writeModulesConfig(config)
  }
}

export async function setupEngine(
  config: Engine,
  options: {
    setupDocker?: boolean
  },
  projectPath = cwd(),
) {
  const components = applyEngine(new DiskFs(projectPath), config, options)

  execSync(components.install[config.packageManager], {
    stdio: ["ignore", "ignore", "pipe"],
    cwd: projectPath,
  })

  return components
}

export interface ModuleInfo {
  name: string
  packageName: string | null
  version: string | null
}

export function readModuleInfo(name: string, dir = modulePath(name)) {
  const read = (file: string): Record<string, string | undefined> => {
    try {
      return readJSON(path.join(dir, file))
    } catch {
      return {}
    }
  }

  const packageJson = read("package.json")
  const manifest = read("module.json")

  return {
    name,
    packageName: packageJson.name ?? null,
    version: packageJson.version ?? manifest.version ?? null,
  } satisfies ModuleInfo
}

/**
 * Copy the code files of a module from src/ (or root if absent) and its top-level metadata.
 */
export function copyModuleFiles(packageDir: string, destPath: string) {
  fs.mkdirSync(destPath, { recursive: true })

  const srcDir = path.join(packageDir, "src")

  fs.cpSync(fs.existsSync(srcDir) ? srcDir : packageDir, destPath, {
    recursive: true,
    filter: (source) =>
      !["node_modules", ".git"].includes(path.basename(source)),
  })

  for (const file of ["package.json", "module.json", "README.md"]) {
    const srcFile = path.join(packageDir, file)
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(destPath, file))
    }
  }
}

/**
 * Downloads and unpacks an NPM package, extracting code files from src/ (or root if absent)
 * and copying top-level metadata cleanly to the destination.
 * Pass the path of a tarball with an empty version to unpack a local package.
 */
export function unpackNpmModule(
  packageName: string,
  version: string,
  destPath: string,
) {
  const spec = version ? `${packageName}@${version}` : packageName

  if (spec.startsWith("-") || /["`$%!\r\n]/.test(spec)) {
    throw new Error(`Invalid package specifier: "${spec}"`)
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bot-ts-module-"))

  try {
    execSync(`npm pack "${spec}" --pack-destination "${tmpDir}"`, {
      stdio: ["ignore", "ignore", "pipe"],
    })

    const tarball = fs.readdirSync(tmpDir).find((f) => f.endsWith(".tgz"))

    if (!tarball) throw new Error(`Unable to download "${spec}"`)

    execSync(`tar -xzf "${path.join(tmpDir, tarball)}" -C "${tmpDir}"`, {
      stdio: ["ignore", "ignore", "pipe"],
    })

    copyModuleFiles(path.join(tmpDir, "package"), destPath)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

export interface OutputOptions {
  yes?: boolean
  json?: boolean
}

/**
 * Run a command action: errors set the exit code, and with "json"
 * only the result is written on the standard output.
 */
export async function runCommand(
  options: OutputOptions,
  action: () => Promise<unknown>,
) {
  const log = console.log

  if (options.json) console.log = console.error

  try {
    const result = await action()
    if (options.json && result !== undefined) log(JSON.stringify(result))
  } catch (error) {
    console.error(util.styleText("red", (error as Error).message))
    process.exitCode = 1
  } finally {
    console.log = log
  }
}
