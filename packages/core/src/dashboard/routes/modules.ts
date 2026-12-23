import { execFile } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import env from "../../env.js"
import logger from "../../logger.js"
import { modulesPath } from "../../module.js"
import { compatibility } from "../../util.js"
import { HttpError, type Route } from "../http.js"

const PACKAGE_NAME =
  /^(?:@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*(?:@[a-z0-9][a-z0-9._+-]*)?$/i
const MODULE_NAME = /^[a-z0-9][a-z0-9._-]*$/i

function readJSON(filepath: string): Record<string, string | undefined> {
  try {
    return JSON.parse(fs.readFileSync(filepath, "utf-8"))
  } catch {
    return {}
  }
}

function listModules() {
  const directory = modulesPath()

  if (!fs.existsSync(directory)) return []

  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => {
      const manifest = readJSON(path.join(directory, name, "module.json"))
      const packageJSON = readJSON(path.join(directory, name, "package.json"))

      return {
        name,
        packageName: packageJSON.name ?? null,
        version: packageJSON.version ?? manifest.version ?? "0.0.0",
        description: manifest.description ?? packageJSON.description ?? "",
      }
    })
}

/**
 * Run the CLI of the project with its package manager
 */
function runCLI(args: string[]) {
  const exec = compatibility.components.exec?.[env.PACKAGE_MANAGER ?? "npm"]

  if (!exec) throw new HttpError(500, "Unknown package manager")

  const [command, ...prefix] = `${exec} @ghom/bot.ts-cli`.split(" ")

  return new Promise<void>((resolve, reject) => {
    const child = execFile(
      command,
      [...prefix, ...args],
      {
        cwd: process.cwd(),
        timeout: 180_000,
        // package managers are shell scripts on windows, arguments are validated
        shell: process.platform === "win32",
      },
      (error, stdout, stderr) => {
        if (!error) return resolve()

        const output = `${stderr}\n${stdout}`.trim().slice(-500)
        logger.error(`${command} ${args.join(" ")}: ${output}`)
        reject(new HttpError(500, output || error.message))
      },
    )

    child.stdin?.end()
  })
}

export function createModuleRoutes(installAllowed: boolean): Route[] {
  const checkAllowed = () => {
    if (!installAllowed)
      throw new HttpError(403, "Module management is disabled")
  }

  let busy = false

  async function exclusive(args: string[]) {
    if (busy) throw new HttpError(409, "A module operation is already running")

    busy = true

    try {
      await runCLI(args)
    } finally {
      busy = false
    }

    return { ok: true }
  }

  return [
    { method: "GET", path: "/api/modules", handler: listModules },
    {
      method: "POST",
      path: "/api/modules/install",
      async handler({ body }) {
        checkAllowed()

        const { packageName } = await body<{ packageName?: unknown }>()

        if (typeof packageName !== "string" || !PACKAGE_NAME.test(packageName))
          throw new HttpError(400, "Invalid package name")

        return exclusive(["module", "install", packageName])
      },
    },
    {
      method: "DELETE",
      path: "/api/modules/:name",
      handler({ params }) {
        checkAllowed()

        if (
          !MODULE_NAME.test(params.name) ||
          !listModules().some((module) => module.name === params.name)
        )
          throw new HttpError(404, "Unknown module")

        return exclusive(["module", "remove", params.name])
      },
    },
  ]
}
