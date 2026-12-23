import { buttonHandler, buttons } from "../../button.js"
import client from "../../client.js"
import { commandHandler, commands, resetDefaultCommand } from "../../command.js"
import { cronHandler, cronList } from "../../cron.js"
import env from "../../env.js"
import { type FlaggedElementType, flags } from "../../flags.js"
import { listenerHandler, listeners, unbindListeners } from "../../listener.js"
import logger from "../../logger.js"
import { moduleHandler } from "../../module.js"
import {
  registerSlashCommands,
  slashCommandHandler,
  slashCommands,
} from "../../slash.js"
import { convertDistPathToSrc, relativeRootPath } from "../../util.js"
import { HttpError, type Route } from "../http.js"

interface Element {
  type: FlaggedElementType
  name: string
  description: string
  filepath?: string
  native: boolean
}

function collect(): Element[] {
  const fromCollection = (
    type: FlaggedElementType,
    collection: Iterable<{
      options: { name: string; description: string }
      filepath?: string
      native?: boolean
    }>,
  ): Element[] =>
    [...collection].map((element) => ({
      type,
      name: element.options.name,
      description: element.options.description,
      filepath: element.filepath,
      native: !!element.native,
    }))

  return [
    ...fromCollection("command", commands.values()),
    ...fromCollection("slash", slashCommands.values()),
    ...[...listeners.values()].map(({ name, filepath, listener }) => ({
      type: "listener" as const,
      name,
      description: listener.options.description,
      filepath,
      native: /\.native\.[jt]s$/.test(filepath),
    })),
    ...fromCollection("button", buttons.values()),
    ...fromCollection("cron", cronList.values()),
  ]
}

async function describe({ filepath, ...element }: Element) {
  return {
    ...element,
    file: filepath
      ? convertDistPathToSrc(relativeRootPath(filepath)).replaceAll("\\", "/")
      : null,
    ...(await flags.describe(element.type, element.name)),
  }
}

let reloading = false

async function reload() {
  if (reloading) throw new HttpError(409, "A reload is already running")

  reloading = true

  try {
    for (const cron of cronList.values()) cron.destroy()
    unbindListeners()
    commands.clear()
    resetDefaultCommand()
    slashCommands.clear()
    buttons.clear()
    cronList.clear()

    const handlers: { destroy(): void; init(): Promise<void> }[] = [
      cronHandler,
      buttonHandler,
      commandHandler,
      slashCommandHandler,
      listenerHandler,
    ]

    for (const handler of handlers) {
      handler.destroy()
      await handler.init()
    }

    await moduleHandler.reloadRootFiles()

    if (client.isReady()) {
      for (const cron of cronList.values()) cron.start()
      await registerSlashCommands(client, env.BOT_GUILD)
    }

    logger.success("elements reloaded")
  } finally {
    reloading = false
  }
}

export const elementRoutes: Route[] = [
  {
    method: "GET",
    path: "/api/elements",
    handler: () => Promise.all(collect().map(describe)),
  },
  {
    method: "PATCH",
    path: "/api/elements/:type/:name",
    async handler({ params, body }) {
      const element = collect().find(
        (item) => item.type === params.type && item.name === params.name,
      )

      if (!element) throw new HttpError(404, "Unknown element")

      const { enabled, guildId, guildEnabled } = await body<{
        enabled?: unknown
        guildId?: unknown
        guildEnabled?: unknown
      }>()

      if (enabled !== undefined && typeof enabled !== "boolean")
        throw new HttpError(400, "'enabled' must be a boolean")

      if (guildEnabled !== undefined) {
        if (typeof guildId !== "string" || !/^\d{1,32}$/.test(guildId))
          throw new HttpError(400, "'guildId' is required")

        if (guildEnabled !== null && typeof guildEnabled !== "boolean")
          throw new HttpError(400, "'guildEnabled' must be a boolean or null")

        await flags.set(element.type, element.name, guildEnabled, guildId)
      }

      if (enabled !== undefined)
        await flags.set(element.type, element.name, enabled)

      return describe(element)
    },
  },
  {
    method: "POST",
    path: "/api/elements/cron/:name/run",
    async handler({ params }) {
      const cron = cronList.get(params.name)

      if (!cron) throw new HttpError(404, "Unknown cron")

      try {
        await cron.run()
      } catch (error) {
        logger.error(error as Error, cron.filepath, true)
        throw new HttpError(500, "The cron job failed, see the logs")
      }

      return { ok: true }
    },
  },
  {
    method: "POST",
    path: "/api/elements/reload",
    async handler() {
      if (env.BOT_MODE !== "development")
        throw new HttpError(403, "Reload is only available in development")

      await reload()

      return { ok: true }
    },
  },
]
