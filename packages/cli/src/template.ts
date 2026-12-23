import { execSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type { PackageJson } from "types-package-json"
import { type ProjectFs, VirtualFs } from "./fs.js"
import { readProjectJSON, writeProjectJSON } from "./project.js"

const IGNORED_EVERYWHERE = new Set([
  "node_modules",
  ".git",
  ".turbo",
  ".rollup.cache",
  ".tsbuildinfo",
])

const IGNORED_PATHS = new Set([
  ".env",
  "dist",
  "data",
  "temp",
  ".botts",
  ".factory.lockfiles.js",
  ".factory.readme.js",
  ".github/funding.yml",
  ".github/workflows/factory.yml",
])

/**
 * Download the @ghom/bot.ts template from NPM and extract it into the destination directory.
 */
export function downloadTemplate(version: string, destination: string) {
  if (!/^[\w.+~^-]+$/.test(version)) {
    throw new Error(`Invalid template version: "${version}"`)
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bot-ts-"))

  try {
    execSync(
      `npm pack "@ghom/bot.ts@${version}" --pack-destination "${tmpDir}" --quiet`,
      { stdio: ["ignore", "ignore", "pipe"] },
    )

    const tarball = fs.readdirSync(tmpDir).find((f) => f.endsWith(".tgz"))

    if (!tarball) throw new Error(`Unable to download @ghom/bot.ts@${version}`)

    fs.mkdirSync(destination, { recursive: true })
    execSync(
      `tar -xzf "${path.join(tmpDir, tarball)}" --strip-components=1 -C "${destination}"`,
      { stdio: ["ignore", "ignore", "pipe"] },
    )
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

export function readTemplate(templatePath: string): VirtualFs {
  const root = path.resolve(templatePath)
  const files = new VirtualFs()

  const walk = (directory: string) => {
    for (const entry of fs.readdirSync(path.join(root, directory), {
      withFileTypes: true,
    })) {
      const relative = path.posix.join(directory, entry.name)

      if (IGNORED_EVERYWHERE.has(entry.name) || IGNORED_PATHS.has(relative)) {
        continue
      }

      if (entry.isDirectory()) walk(relative)
      else if (entry.isFile()) {
        const absolute = path.join(root, relative)

        // compiled files lying next to their sources are not part of the template
        if (
          relative.startsWith("src/") &&
          relative.endsWith(".js") &&
          fs.existsSync(absolute.replace(/\.js$/, ".ts"))
        ) {
          continue
        }

        const content = fs.readFileSync(absolute, "utf8")

        if (!content.includes("\0")) files.write(relative, content)
      }
    }
  }

  walk("")

  return files
}

function readWorkspaceVersions(templatePath: string) {
  const versions = new Map<string, string>()
  let directory = path.resolve(templatePath)

  while (directory !== path.dirname(directory)) {
    directory = path.dirname(directory)
    if (!fs.existsSync(/*turbopackIgnore: true*/ `${directory}/packages`))
      continue

    for (const group of ["packages", "packages/modules", "apps"]) {
      const groupDir = path.join(/*turbopackIgnore: true*/ directory, group)

      if (!fs.existsSync(/*turbopackIgnore: true*/ groupDir)) continue

      for (const name of fs.readdirSync(/*turbopackIgnore: true*/ groupDir)) {
        try {
          const packageJson = JSON.parse(
            fs.readFileSync(
              /*turbopackIgnore: true*/ `${groupDir}/${name}/package.json`,
              "utf8",
            ),
          )
          versions.set(packageJson.name, `^${packageJson.version}`)
        } catch {}
      }
    }

    break
  }

  return versions
}

/**
 * Replace the "workspace:" protocol, which only works inside the bot.ts monorepo.
 */
export function resolveWorkspaceDependencies(
  files: ProjectFs,
  templatePath: string,
) {
  const versions = readWorkspaceVersions(templatePath)
  const packageJson = readProjectJSON<PackageJson>(files, "package.json")

  for (const dependencies of [
    packageJson.dependencies,
    packageJson.devDependencies,
    packageJson.optionalDependencies,
    packageJson.peerDependencies,
  ] as (Record<string, string> | undefined)[]) {
    for (const [name, version] of Object.entries(dependencies ?? {})) {
      if (version.startsWith("workspace:") && dependencies) {
        dependencies[name] = versions.get(name) ?? "latest"
      }
    }
  }

  writeProjectJSON(files, "package.json", packageJson)
}
