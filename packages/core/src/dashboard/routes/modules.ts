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

function getCommand(component: "exec" | "install") {
  const command =
    compatibility.components[component]?.[env.PACKAGE_MANAGER ?? "npm"]

  if (!command) throw new HttpError(500, "Unknown package manager")

  return command.split(" ")
}

function run([command, ...args]: string[]) {
  return new Promise<string>((resolve, reject) => {
    const child = execFile(
      command,
      args,
      {
        cwd: process.cwd(),
        timeout: 300_000,
        maxBuffer: 10 * 1024 * 1024,
        // package managers are shell scripts on windows, arguments are validated
        shell: process.platform === "win32",
      },
      (error, stdout, stderr) => {
        if (!error) return resolve(stdout)

        const output = `${stderr}\n${stdout}`.trim().slice(-500)
        logger.error(`${command} ${args.join(" ")}: ${output}`)
        reject(new HttpError(500, output || error.message))
      },
    )

    child.stdin?.end()
  })
}

/**
 * The CLI writes its result as JSON on the last line of the standard output
 */
function parseResult(output: string): { name?: string; version?: string } {
  try {
    const { name, version } = JSON.parse(output.trim().split("\n").at(-1) ?? "")

    return { name, version: version ?? undefined }
  } catch {
    throw new HttpError(500, "Unexpected output of the bot.ts CLI")
  }
}

export function createModuleRoutes(installAllowed: boolean): Route[] {
  const checkAllowed = () => {
    if (!installAllowed)
      throw new HttpError(403, "Module management is disabled")
  }

  let busy = false

  async function exclusive(action: "install" | "remove", target: string) {
    if (busy) throw new HttpError(409, "A module operation is already running")

    busy = true

    try {
      const install = getCommand("install")
      const result = parseResult(
        await run([
          ...getCommand("exec"),
          "@ghom/bot.ts-cli",
          "module",
          action,
          target,
          "--yes",
          "--json",
        ]),
      )

      try {
        await run(install)
      } catch (error) {
        throw new HttpError(
          500,
          `The module was ${action === "install" ? "installed" : "removed"} but "${install.join(" ")}" failed, run it manually then restart the bot: ${(error as Error).message}`,
        )
      }

      return { ok: true, restartRequired: true, ...result }
    } finally {
      busy = false
    }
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

        return exclusive("install", packageName)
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

        return exclusive("remove", params.name)
      },
    },
  ]
}
