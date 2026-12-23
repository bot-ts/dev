import { execSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import readline from "node:readline"
import url from "node:url"
import util from "node:util"
import dotenv from "dotenv"
import ejs from "ejs"
import glob from "fast-glob"
import gitCommitInfo from "git-commit-info"

const filename = url.fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const rootDir = path.join(dirname, "..")

// the framework is developed in the "apps/framework" directory of the monorepo
const repository = "https://github.com/bot-ts/dev.git"
const rawUpdater =
  "https://raw.githubusercontent.com/bot-ts/dev/master/apps/framework/scripts/update-framework.js"
const templatePath = "temp/apps/framework"
const templateDir = path.join(rootDir, ...templatePath.split("/"))

dotenv.config({
  path: path.join(rootDir, ".env"),
  quiet: true,
})

if (!process.env.RUNTIME) process.env.RUNTIME = "node"
if (!process.env.PACKAGE_MANAGER) process.env.PACKAGE_MANAGER = "npm"

const warnings = []

function clearLastLine() {
  readline.clearLine(process.stdout, 0)
  readline.cursorTo(process.stdout, 0)
}

async function _checkUpdater() {
  process.stdout.write("Checking for updater updates...")

  const response = await fetch(rawUpdater)

  if (!response.ok) {
    throw new Error(`Unable to fetch the updater (${response.status})`)
  }

  const remote = await response.text()
  const local = await fs.promises.readFile(filename, { encoding: "utf8" })

  if (remote !== local) {
    clearLastLine()
    process.stdout.write("⚠️ Updater is outdated, updating...")

    await fs.promises.writeFile(filename, remote, "utf8")

    clearLastLine()
    console.log("✅ Updated updater")

    const { components } = JSON.parse(
      fs.readFileSync(path.join(rootDir, "compatibility.json"), "utf-8"),
    )

    execSync(`${components.run[process.env.PACKAGE_MANAGER]} update`, {
      cwd: rootDir,
      stdio: "inherit",
    })

    process.exit(0)
  } else {
    clearLastLine()
    console.log("✅ Updater is up to date")
  }
}

async function _cleanTemp() {
  const tempPath = path.join(rootDir, "temp")

  if (fs.existsSync(tempPath)) {
    fs.rmSync(tempPath, { recursive: true, force: true })
  }

  console.log("✅ Cleaned update files")
}

function _downloadTemp() {
  process.stdout.write("Downloading files...")

  execSync(`git clone --depth 1 ${repository} temp`, {
    cwd: rootDir,
    stdio: "ignore",
  })

  clearLastLine()
  console.log("✅ Downloaded update files")
}

async function _removeObsoleteNativeFiles() {
  const localNativeFiles = glob.sync("src/**/*.native.ts", { cwd: rootDir })
  const remoteAsLocal = new Set(
    glob.sync("src/**/*.native.ts", { cwd: templateDir }),
  )

  for (const localFile of localNativeFiles) {
    if (!remoteAsLocal.has(localFile)) {
      const fullPath = path.join(rootDir, localFile)

      await fs.promises.unlink(fullPath)

      console.log(`🗑️ Removed obsolete '${localFile}'`)
    }
  }
}

async function _overrideNativeFiles() {
  process.stdout.write("Installing new files...")

  const files = [
    "**/*.native.ts",
    "src/index.ts",
    "src/index.test.ts",
    ".gitattributes",
    ".gitignore",
    "Dockerfile",
    "docker-compose.yml",
    "compatibility.json",
    "biome.json",
    "rollup.config.mjs",
    ".template.env",
    "tsconfig.json",
    "scripts/*.js",
    "templates/*.ejs",
  ]

  for (const relativePath of glob.sync(files, {
    cwd: templateDir,
    dot: true,
  })) {
    const dest = path.join(rootDir, relativePath)

    await fs.promises.mkdir(path.dirname(dest), { recursive: true })

    await fs.promises.copyFile(path.join(templateDir, relativePath), dest)
  }

  clearLastLine()
  console.log("✅ Updated native files")
}

/**
 * The core is now the "@ghom/bot.ts-core" package, the former core files are moved aside
 */
async function _removeLegacyCore() {
  const coreDir = path.join(rootDir, "temp", "packages", "core", "src")
  const backupDir = path.join(rootDir, ".botts", "legacy-core")

  for (const file of glob.sync("src/core/*.ts", { cwd: rootDir })) {
    const name = path.basename(file).replace(".native", "")

    if (name === "database.ts" || !fs.existsSync(path.join(coreDir, name))) {
      continue
    }

    await fs.promises.mkdir(backupDir, { recursive: true })
    await fs.promises.rename(
      path.join(rootDir, file),
      path.join(backupDir, path.basename(file)),
    )

    warnings.push(
      `'${file}' is now provided by @ghom/bot.ts-core, moved to .botts/legacy-core`,
    )
  }
}

async function _copyConfig() {
  for (const relativePath of ["src/config.ts", "src/types.ts"]) {
    const dest = path.join(rootDir, relativePath)

    if (!fs.existsSync(dest)) {
      await fs.promises.copyFile(path.join(templateDir, relativePath), dest)
    }
  }

  console.log("✅ Updated config files")
}

async function _removeDuplicates() {
  const files = glob.sync("src/**/*.native.ts", { cwd: rootDir })

  for (const file of files) {
    const dest = path.join(rootDir, file.replace(".native", ""))

    if (fs.existsSync(dest)) {
      await fs.promises.unlink(file)

      console.log(`✅ Kept custom '${path.relative(rootDir, file)}'`)
    }
  }
}

async function _updatePackageJSON() {
  const localPackageJSON = JSON.parse(
    await fs.promises.readFile(path.join(rootDir, "package.json"), {
      encoding: "utf8",
    }),
  )
  const remotePackageJSON = JSON.parse(
    await fs.promises.readFile(path.join(templateDir, "package.json"), {
      encoding: "utf8",
    }),
  )

  localPackageJSON.type = remotePackageJSON.type
  localPackageJSON.version = remotePackageJSON.version
  localPackageJSON.engines = remotePackageJSON.engines
  localPackageJSON.imports = remotePackageJSON.imports

  const { templates, components } = JSON.parse(
    fs.readFileSync(path.join(rootDir, "compatibility.json"), "utf-8"),
  )

  const replaceTags = (template) => {
    return template.replace(/{([a-z-]+)}/g, (_, tag) => {
      if (components[tag]) {
        if ("node" in components[tag]) {
          return components[tag][process.env.RUNTIME]
        }

        return components[tag][process.env.PACKAGE_MANAGER]
      }

      throw new Error(
        `Tag "${tag}" not found in compatibility.json, please remove the tag from the file.`,
      )
    })
  }

  for (const [key, value] of Object.entries(templates)) {
    if (typeof value === "string") {
      localPackageJSON.scripts[key] = replaceTags(value)
    } else if (typeof value === "object") {
      localPackageJSON.scripts[key] = replaceTags(
        value[process.env.RUNTIME] ?? value.default,
      )
    }
  }

  // the "workspace:" protocol only works inside the monorepo
  const versions = new Map(
    glob
      .sync(["packages/*/package.json", "apps/*/package.json"], {
        cwd: path.join(rootDir, "temp"),
        absolute: true,
      })
      .map((file) => JSON.parse(fs.readFileSync(file, "utf-8")))
      .map((json) => [json.name, `^${json.version}`]),
  )

  for (const baseKey of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
  ]) {
    localPackageJSON[baseKey] ??= {}

    const dependencies = localPackageJSON[baseKey]
    const newDependencies = remotePackageJSON[baseKey] ?? {}

    for (const [key, version] of Object.entries(newDependencies)) {
      if (version.startsWith("workspace:")) {
        newDependencies[key] = versions.get(key) ?? "latest"
      }
    }

    for (const key of Object.keys(newDependencies)) {
      if (/^(?:sqlite3|pg|mysql2)$/.test(key)) continue
      if (
        !(key in dependencies) ||
        dependencies[key] !== newDependencies[key]
      ) {
        console.log(
          `Updated '${key}' [${dependencies[key] ? `${dependencies[key]} => ${newDependencies[key]}` : newDependencies[key]}]`,
        )
        dependencies[key] = newDependencies[key]
      }
    }
  }

  fs.writeFileSync(
    path.join(rootDir, "package.json"),
    JSON.stringify(localPackageJSON, null, 2),
    { encoding: "utf8" },
  )

  console.log("✅ Updated package.json")
}

async function _updateDependencies() {
  process.stdout.write(
    `Updating dependencies with ${process.env.PACKAGE_MANAGER}...`,
  )

  const compatibility = JSON.parse(
    fs.readFileSync(path.join(rootDir, "compatibility.json"), "utf-8"),
  )

  execSync(compatibility.components.install[process.env.PACKAGE_MANAGER], {
    cwd: rootDir,
    stdio: "ignore",
  })

  clearLastLine()
  console.log("\r✅ Updated dependencies")
}

async function _updateDatabaseFile() {
  const packageJSON = JSON.parse(
    await fs.promises.readFile(path.join(rootDir, "package.json"), {
      encoding: "utf8",
    }),
  )

  const client = ["mysql2", "sqlite3", "pg"].find(
    (name) => name in packageJSON.dependencies,
  )

  const template = await fs.promises.readFile(
    path.join(rootDir, "templates", "database.ejs"),
    { encoding: "utf8" },
  )

  await fs.promises.writeFile(
    path.join(rootDir, "src", "core", "database.ts"),
    ejs.compile(template)({ client }),
    { encoding: "utf8" },
  )

  console.log("✅ Updated database")
}

async function _gitLog() {
  const newVersion = gitCommitInfo({ cwd: path.join(rootDir, "temp") })

  console.log(
    `✅ Updated bot.ts [${newVersion.shortCommit}] ${newVersion.date} - ${newVersion.message}`,
  )
}

async function _showWarnings() {
  for (const warning of warnings) {
    console.warn(`⚠️ Warning '${warning}'`)
  }
}

async function _formatGeneratedFiles() {
  process.stdout.write("Formatting files...")

  const { components } = JSON.parse(
    fs.readFileSync(path.join(rootDir, "compatibility.json"), "utf-8"),
  )

  try {
    execSync(`${components.run[process.env.PACKAGE_MANAGER]} format`, {
      cwd: rootDir,
      stdio: "ignore",
    })

    clearLastLine()
    console.log("✅ Formatted files")
  } catch {
    clearLastLine()
    console.error(
      `⚠️ Some files could not be fixed automatically, please run the ${util.styleText(
        "yellow",
        `${components.run[process.env.PACKAGE_MANAGER]} format`,
      )} command.`,
    )
  }
}

try {
  await _checkUpdater()
  await _cleanTemp()
  await _downloadTemp()
  await _removeObsoleteNativeFiles()
  await _overrideNativeFiles()
  await _copyConfig()
  await _removeDuplicates()
  await _removeLegacyCore()
  await _updatePackageJSON()
  await _updateDependencies()
  await _updateDatabaseFile()
  await _gitLog()
  await _cleanTemp()
  await _showWarnings()
  await _formatGeneratedFiles()
} catch (error) {
  await fs.promises
    .rm(path.join(rootDir, "temp"), { recursive: true, force: true })
    .catch(console.error)
  throw error
}

console.log("✅ Updated successfully")
