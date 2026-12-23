import fs from "node:fs"
import * as discord from "discord.js"
import client from "../../client.js"
import database from "../../database.js"
import env from "../../env.js"
import { type LogLine, logBuffer } from "../../log-buffer.js"
import { usage } from "../../usage.js"
import { uptime } from "../../util.js"
import { HttpError, type Route, toJSON } from "../http.js"
import {
  createCpuMeter,
  type MetricsRange,
  MetricsStore,
  SAMPLE_INTERVAL,
} from "../metrics.js"

// installed version of the core, not the one of the bot project
const { version: coreVersion } = JSON.parse(
  fs.readFileSync(new URL("../../../package.json", import.meta.url), "utf-8"),
) as { version: string }

const ping = () => Math.max(0, Math.round(client.ws.ping || 0))

function runtimeVersions() {
  const global = globalThis as { Deno?: { version: { deno: string } } }

  if (process.versions.bun) return { bun: process.versions.bun }
  if (global.Deno) return { deno: global.Deno.version.deno }

  return { node: process.versions.node }
}

function presence() {
  const current = client.user?.presence
  const activity = current?.activities[0]

  return {
    status:
      !current || current.status === "offline" ? "invisible" : current.status,
    activity: activity
      ? {
          type: discord.ActivityType[activity.type],
          name:
            activity.type === discord.ActivityType.Custom
              ? (activity.state ?? activity.name)
              : activity.name,
        }
      : null,
  }
}

function discordCaches() {
  let members = 0
  let roles = 0
  let messages = 0

  for (const guild of client.guilds.cache.values()) {
    members += guild.members.cache.size
    roles += guild.roles.cache.size
  }

  for (const channel of client.channels.cache.values())
    if ("messages" in channel) messages += channel.messages.cache.size

  return {
    guilds: client.guilds.cache.size,
    channels: client.channels.cache.size,
    users: client.users.cache.size,
    members,
    roles,
    messages,
    emojis: client.emojis.cache.size,
  }
}

function ormCaches() {
  const caches: Record<string, number> = {}

  for (const table of database.cachedTables) {
    const internal = table as unknown as {
      _whereCache?: { _cache?: Map<string, unknown> }
    }

    caches[table.options.name] = internal._whereCache?._cache?.size ?? 0
  }

  return caches
}

export function createMonitoringRoutes() {
  const metrics = new MetricsStore()
  const cpu = createCpuMeter()
  const overviewCpu = createCpuMeter()
  const streams = new Set<() => void>()

  const sample = () => {
    const window = usage.takeWindow()

    metrics.push({
      t: Date.now(),
      cpu: cpu(),
      rss: process.memoryUsage().rss,
      ping: ping(),
      commands: window.commands,
      events: window.events,
    })
  }

  sample()

  const timer = setInterval(sample, SAMPLE_INTERVAL)

  timer.unref()

  const routes: Route[] = [
    {
      method: "GET",
      path: "/api/overview",
      handler() {
        const { rss, heapUsed, heapTotal } = process.memoryUsage()

        return {
          bot: {
            id: client.user?.id ?? env.BOT_ID ?? "",
            tag: client.user?.tag ?? env.BOT_NAME ?? "",
            avatarURL: client.user?.displayAvatarURL() ?? null,
            ...presence(),
          },
          uptime: uptime(),
          ping: ping(),
          guildCount: client.guilds.cache.size,
          userCount: client.guilds.cache.reduce(
            (total, guild) => total + (guild.memberCount || 0),
            0,
          ),
          memory: { rss, heapUsed, heapTotal },
          cpu: { percent: overviewCpu() },
          versions: {
            ...runtimeVersions(),
            discordjs: discord.version,
            botts: coreVersion,
          },
        }
      },
    },
    {
      method: "GET",
      path: "/api/metrics",
      handler({ query }) {
        const range = query.get("range") ?? "1h"

        if (!["1h", "24h", "7d"].includes(range))
          throw new HttpError(400, "Invalid range")

        return metrics.range(range as MetricsRange)
      },
    },
    { method: "GET", path: "/api/stats", handler: () => usage.list() },
    {
      method: "GET",
      path: "/api/logs",
      handler: ({ query }) => logBuffer.since(Number(query.get("since")) || 0),
    },
    {
      method: "GET",
      path: "/api/logs/stream",
      handler({ req, res }) {
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store",
          Connection: "keep-alive",
        })
        res.write(": connected\n\n")

        const unsubscribe = logBuffer.subscribe((line: LogLine) => {
          res.write(`data: ${toJSON(line)}\n\n`)
        })

        const keepAlive = setInterval(() => res.write(": ping\n\n"), 20_000)

        const close = () => {
          clearInterval(keepAlive)
          unsubscribe()
          streams.delete(end)
        }

        const end = () => {
          close()
          res.end()
        }

        streams.add(end)
        req.on("close", close)
      },
    },
    {
      method: "GET",
      path: "/api/caches",
      handler: () => ({ discord: discordCaches(), orm: ormCaches() }),
    },
  ]

  return {
    routes,
    close() {
      clearInterval(timer)
      for (const end of streams) end()
    },
  }
}
