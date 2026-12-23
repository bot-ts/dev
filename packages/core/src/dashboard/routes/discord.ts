import * as discord from "discord.js"
import client from "../../client.js"
import { HttpError, type Route } from "../http.js"

const STATUSES = ["online", "idle", "dnd", "invisible"] as const
const ACTIVITY_TYPES = [
  "Playing",
  "Streaming",
  "Listening",
  "Watching",
  "Competing",
  "Custom",
] as const
const MAX_AVATAR_SIZE = 8 * 1024 * 1024

type Status = (typeof STATUSES)[number]

function readyClient() {
  if (!client.isReady())
    throw new HttpError(503, "The bot is not connected to Discord")

  return client
}

async function discordCall<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise
  } catch (error) {
    throw new HttpError(
      502,
      error instanceof Error ? error.message : "Discord request failed",
    )
  }
}

function parseAvatar(value: unknown): Buffer {
  const match =
    typeof value === "string"
      ? /^data:image\/(?:png|jpe?g|gif|webp);base64,([a-z0-9+/=]+)$/i.exec(
          value,
        )
      : null

  if (!match) throw new HttpError(400, "'avatar' must be an image data URL")

  return Buffer.from(match[1], "base64")
}

function parseActivity(value: unknown): discord.ActivityOptions[] {
  if (value === null) return []

  const { type, name } = (value ?? {}) as { type?: unknown; name?: unknown }

  if (typeof name !== "string" || !name || name.length > 128)
    throw new HttpError(400, "Invalid activity name")

  const key = ACTIVITY_TYPES.find((item) => item === type)

  if (!key) throw new HttpError(400, "Invalid activity type")

  const activityType = discord.ActivityType[key]

  return [
    activityType === discord.ActivityType.Custom
      ? { type: activityType, name: "custom", state: name }
      : { type: activityType, name },
  ]
}

export const discordRoutes: Route[] = [
  {
    method: "GET",
    path: "/api/guilds",
    handler: () =>
      client.guilds.cache.map((guild) => ({
        id: guild.id,
        name: guild.name,
        iconURL: guild.iconURL(),
        memberCount: guild.memberCount,
        permissions: guild.members.me?.permissions.toArray() ?? [],
        joinedAt: guild.joinedAt.toISOString(),
      })),
  },
  {
    method: "POST",
    path: "/api/guilds/:id/leave",
    async handler({ params }) {
      const guild = readyClient().guilds.cache.get(params.id)

      if (!guild) throw new HttpError(404, "Unknown guild")

      await discordCall(guild.leave())

      return { ok: true }
    },
  },
  {
    method: "PATCH",
    path: "/api/bot",
    async handler({ body }) {
      const patch = await body<{
        username?: unknown
        avatar?: unknown
        status?: unknown
        activity?: unknown
      }>(MAX_AVATAR_SIZE * 2)

      const { username } = patch
      const status = STATUSES.find((item) => item === patch.status)

      if (
        username !== undefined &&
        (typeof username !== "string" ||
          username.length < 2 ||
          username.length > 32)
      )
        throw new HttpError(400, "Invalid username")

      if (patch.status !== undefined && !status)
        throw new HttpError(400, "Invalid status")

      const avatar =
        patch.avatar === undefined ? undefined : parseAvatar(patch.avatar)
      const activities =
        patch.activity === undefined ? undefined : parseActivity(patch.activity)

      const { user } = readyClient()

      if (username !== undefined) await discordCall(user.setUsername(username))

      if (avatar) await discordCall(user.setAvatar(avatar))

      if (status || activities) {
        const previous = user.presence.status

        user.setPresence({
          status:
            status ??
            ((previous === "offline" ? "invisible" : previous) as Status),
          activities:
            activities ??
            user.presence.activities.map(({ type, name, state, url }) => ({
              type,
              name,
              state: state ?? undefined,
              url: url ?? undefined,
            })),
        })
      }

      return { ok: true }
    },
  },
]
