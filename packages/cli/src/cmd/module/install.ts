import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { styleText } from "node:util"
import { input } from "@inquirer/prompts"
import { Command } from "commander"
import {
  copyModuleFiles,
  cwd,
  enableModule,
  isBotTsProject,
  loader,
  modulePath,
  type OutputOptions,
  readModuleInfo,
  runCommand,
  unpackNpmModule,
} from "#src/util"

const MODULE_NAME = /^[a-z][a-z0-9-]*$/

export interface InstallOptions extends OutputOptions {
  name?: string
}

function parseSource(source: string) {
  const resolved = path.resolve(source)
  const stats = fs.statSync(resolved, { throwIfNoEntry: false })
  const explicitPath = /^[./\\]/.test(source) || path.isAbsolute(source)

  if (stats?.isFile() && /\.(tgz|tar\.gz)$/.test(source)) {
    return { type: "tarball" as const, path: resolved }
  }

  // a bare package name must not be mistaken for a directory of the project
  if (
    stats?.isDirectory() &&
    (explicitPath ||
      ["module.json", "package.json"].some((file) =>
        fs.existsSync(path.join(resolved, file)),
      ))
  ) {
    return { type: "directory" as const, path: resolved }
  }

  if (/^(https?:\/\/|git\+|git@|github:|gitlab:)/.test(source)) {
    return {
      type: "git" as const,
      url: source
        .replace(/^git\+/, "")
        .replace(/^github:/, "https://github.com/")
        .replace(/^gitlab:/, "https://gitlab.com/"),
    }
  }

  const separator = source.lastIndexOf("@")

  return {
    type: "npm" as const,
    packageName: separator > 0 ? source.slice(0, separator) : source,
    version: separator > 0 ? source.slice(separator + 1) : "latest",
  }
}

function defaultName(source: string) {
  const parsed = parseSource(source)
  const base =
    parsed.type === "npm"
      ? parsed.packageName
      : parsed.type === "git"
        ? parsed.url
        : parsed.path

  return path
    .basename(base.replace(/\/+$/, ""))
    .replace(/\.(git|tgz|tar\.gz)$/, "")
    .replace(/^bot\.ts-module-/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
}

function fetchModule(source: string, destination: string) {
  const parsed = parseSource(source)

  switch (parsed.type) {
    case "directory":
      return copyModuleFiles(parsed.path, destination)
    case "tarball":
      return unpackNpmModule(parsed.path, "", destination)
    case "npm":
      return unpackNpmModule(parsed.packageName, parsed.version, destination)
    case "git": {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bot-ts-clone-"))

      try {
        execFileSync("git", ["clone", "--depth=1", "--", parsed.url, tmpDir], {
          stdio: ["ignore", "ignore", "pipe"],
        })
        copyModuleFiles(tmpDir, destination)
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
      }
    }
  }
}

function readManifestName(dir: string): string | undefined {
  try {
    const { name } = JSON.parse(
      fs.readFileSync(path.join(dir, "module.json"), "utf8"),
    )

    if (typeof name === "string" && MODULE_NAME.test(name)) return name
  } catch {}
}

async function install(source: string, options: InstallOptions) {
  fs.mkdirSync(cwd("src", "modules"), { recursive: true })

  // staged out of "src/modules" so a running bot never scans a partial module
  const staging = fs.mkdtempSync(cwd(".tmp-module-"))

  try {
    const fetching = () => fetchModule(source, staging)

    if (options.json || !process.stdout.isTTY) fetching()
    else await loader(`Fetching ${source}...`, fetching, "Module fetched")

    const name =
      options.name ?? readManifestName(staging) ?? defaultName(source)

    if (!MODULE_NAME.test(name)) {
      throw new Error(`Invalid module name (must be kebab-case): "${name}"`)
    }

    const dest = modulePath(name)

    if (fs.existsSync(dest)) {
      throw new Error(`Module "${name}" already exists at ${dest}`)
    }

    fs.renameSync(staging, dest)
    enableModule(name)

    return { installed: true, name, version: readModuleInfo(name).version }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true })
  }
}

export const handler = async (
  source?: string,
  options: InstallOptions = {},
) => {
  if (!isBotTsProject()) return process.exit(1)

  await runCommand(options, async () => {
    if (source) return install(source, options)

    if (options.yes || options.json) {
      throw new Error("Missing module source")
    }

    const answer = await input({
      message: `Enter the module source ${styleText(
        "gray",
        "(npm package, github url, or local path)",
      )}`,
      required: true,
    })

    const name =
      options.name ??
      (await input({
        message: "Enter the module name (directory name)",
        required: true,
        default: defaultName(answer),
        validate: (v) => MODULE_NAME.test(v) || "Must be kebab-case",
      }))

    return install(answer, { ...options, name })
  })
}

export const command = new Command("install")
  .description("Install a module from npm, git, or a local path")
  .usage("[source] [--options]")
  .argument("[source]", "npm package, git url, local path or tarball")
  .option("-n, --name <name>", "directory name of the module")
  .option("-y, --yes", "never prompt")
  .option("--json", "print the result as JSON")
  .action(handler)
