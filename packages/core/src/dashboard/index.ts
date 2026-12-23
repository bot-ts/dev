import fs from "node:fs"
import type http from "node:http"
import module from "node:module"
import path from "node:path"
import { styleText } from "node:util"
import type { DashboardOptions } from "../config.js"
import { flags } from "../flags.js"
import logger from "../logger.js"
import { usage } from "../usage.js"
import config from "../user-config.js"
import { rootPath } from "../util.js"
import { randomToken } from "./auth.js"
import { databaseRoutes } from "./routes/database.js"
import { discordRoutes } from "./routes/discord.js"
import { elementRoutes } from "./routes/elements.js"
import { createModuleRoutes } from "./routes/modules.js"
import { createMonitoringRoutes } from "./routes/monitoring.js"
import { createSaasRoutes } from "./saas.js"
import { createDashboardServer, isLoopback } from "./server.js"

export const DEFAULT_DASHBOARD_PORT = 3170
export const DEFAULT_SAAS_URL = "https://bot-ts.ghom.fr"

export interface Dashboard {
  server: http.Server
  url: string
  stop(): Promise<void>
}

let current: Dashboard | null = null

function findInterface(): string | null {
  try {
    const manifest = module
      .createRequire(rootPath("package.json"))
      .resolve("@ghom/bot.ts-dashboard/package.json")
    const directory = path.join(path.dirname(manifest), "out")

    return fs.existsSync(directory) ? directory : null
  } catch {
    return null
  }
}

/**
 * Start the local web dashboard if it is enabled in the config, after the
 * database initialization
 */
export async function startDashboard(
  options: DashboardOptions | undefined = config.dashboard,
): Promise<Dashboard | null> {
  if (!options?.enabled) return null
  if (current) return current

  const host = options.host ?? "127.0.0.1"
  const port = options.port ?? DEFAULT_DASHBOARD_PORT

  if (!isLoopback(host) && !options.allowRemote) {
    logger.error(
      `the dashboard is not started: the host ${host} requires "allowRemote: true"`,
    )
    return null
  }

  await flags.init()
  await usage.persist()

  const secret = process.env.DASHBOARD_SECRET
  const token = secret || randomToken(24)
  const hostname = host.includes(":") ? `[${host}]` : host
  const localHost = ["0.0.0.0", "::"].includes(host) ? "127.0.0.1" : hostname

  let url = `http://${localHost}:${port}`

  const staticRoot = findInterface()
  const monitoring = createMonitoringRoutes()

  const server = createDashboardServer({
    token,
    host: hostname,
    allowRemote: options.allowRemote,
    staticRoot,
    onError: (error) => logger.error(error as Error, "dashboard", true),
    routes: [
      ...monitoring.routes,
      ...elementRoutes,
      ...discordRoutes,
      ...databaseRoutes,
      ...createModuleRoutes(options.modules?.install ?? true),
      ...(options.saas?.enabled === false
        ? []
        : createSaasRoutes({
            url: options.saas?.url ?? DEFAULT_SAAS_URL,
            root: process.cwd(),
            origin: () => url,
          })),
    ],
  })

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject)
      server.listen(port, host, () => {
        server.off("error", reject)
        resolve()
      })
    })
  } catch (error) {
    monitoring.close()
    logger.error(
      `the dashboard is not started: ${(error as Error).message}`,
      "dashboard",
    )
    return null
  }

  const address = server.address()

  if (address && typeof address === "object")
    url = `http://${localHost}:${address.port}`

  // written on the console only, the token must not reach the log buffer
  console.log(
    `${styleText("green", "dashboard")} ${url}/${secret ? "" : `?token=${token}`}`,
  )
  logger.log(
    `dashboard listening on ${url}${secret ? " (token: DASHBOARD_SECRET)" : ""}`,
  )

  if (!staticRoot)
    logger.warn(
      "the dashboard interface is missing, add @ghom/bot.ts-dashboard to your bot",
    )

  current = {
    server,
    url,
    async stop() {
      current = null
      monitoring.close()
      await usage.stop()
      await new Promise<void>((resolve) => {
        server.close(() => resolve())
        server.closeAllConnections()
      })
    },
  }

  return current
}

export async function stopDashboard() {
  await current?.stop()
}
