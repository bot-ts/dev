import type { ProjectFile } from "@/lib/files"

/** https://discord.com/developers/docs/topics/permissions */
const PERMISSION_BITS: Record<string, number> = {
  CreateInstantInvite: 0,
  KickMembers: 1,
  BanMembers: 2,
  Administrator: 3,
  ManageChannels: 4,
  ManageGuild: 5,
  AddReactions: 6,
  ViewAuditLog: 7,
  PrioritySpeaker: 8,
  Stream: 9,
  ViewChannel: 10,
  SendMessages: 11,
  SendTTSMessages: 12,
  ManageMessages: 13,
  EmbedLinks: 14,
  AttachFiles: 15,
  ReadMessageHistory: 16,
  MentionEveryone: 17,
  UseExternalEmojis: 18,
  ViewGuildInsights: 19,
  Connect: 20,
  Speak: 21,
  MuteMembers: 22,
  DeafenMembers: 23,
  MoveMembers: 24,
  UseVAD: 25,
  ChangeNickname: 26,
  ManageNicknames: 27,
  ManageRoles: 28,
  ManageWebhooks: 29,
  ManageGuildExpressions: 30,
  UseApplicationCommands: 31,
  RequestToSpeak: 32,
  ManageEvents: 33,
  ManageThreads: 34,
  CreatePublicThreads: 35,
  CreatePrivateThreads: 36,
  UseExternalStickers: 37,
  SendMessagesInThreads: 38,
  UseEmbeddedActivities: 39,
  ModerateMembers: 40,
}

const PRIVILEGED_INTENTS = {
  GuildPresences: { label: "Presence Intent", bit: 13 },
  GuildMembers: { label: "Server Members Intent", bit: 15 },
  MessageContent: { label: "Message Content Intent", bit: 19 },
}

const ADMINISTRATOR = "8"

export type DatabaseDriver = "sqlite3" | "pg" | "mysql2" | null

export type LaunchInfo = {
  permissions: string
  intents: { label: string; bit: number }[]
  database: DatabaseDriver
  commands: { name: string; description: string; slash: boolean }[]
}

const strings = (source: string) =>
  [...source.matchAll(/["']([A-Za-z]+)["']/g)].map((match) => match[1])

const readArray = (content: string, key: string) =>
  strings(new RegExp(`\\b${key}:\\s*\\[([^\\]]*)\\]`).exec(content)?.[1] ?? "")

function readPermissions(config: string) {
  const names = readArray(config, "permissions")

  if (!names.length || names.some((name) => !(name in PERMISSION_BITS))) {
    return ADMINISTRATOR
  }

  return names
    .reduce(
      (bits, name) => bits | (BigInt(1) << BigInt(PERMISSION_BITS[name])),
      BigInt(0),
    )
    .toString()
}

function readDriver(packageJson: string): DatabaseDriver {
  const drivers = ["pg", "mysql2", "sqlite3"] as const
  try {
    const { dependencies = {} } = JSON.parse(packageJson)
    return drivers.find((driver) => driver in dependencies) ?? null
  } catch {
    return null
  }
}

/** What the user has to know to start the bot, read from its files */
export function launchInfo(files: ProjectFile[]): LaunchInfo {
  const read = (path: string) =>
    files.find((file) => file.path === path)?.content ?? ""
  const config = read("src/config.ts")
  const intents = readArray(config, "intents")

  return {
    permissions: readPermissions(config),
    intents: Object.entries(PRIVILEGED_INTENTS)
      .filter(([name]) => intents.includes(name))
      .map(([, intent]) => intent),
    database: readDriver(read("package.json")),
    commands: files
      .filter(
        ({ path }) =>
          /^src\/(slash|commands)\/.+\.ts$/.test(path) &&
          !path.endsWith(".native.ts"),
      )
      .flatMap(({ path, content }) => {
        const name = /^\s*name:\s*"([^"]+)"/m.exec(content)?.[1]
        const description = /^\s*description:\s*"([^"]+)"/m.exec(content)?.[1]
        return name
          ? [
              {
                name,
                description: description ?? "",
                slash: path.startsWith("src/slash/"),
              },
            ]
          : []
      }),
  }
}

export const inviteUrl = (applicationId: string, permissions: string) =>
  `https://discord.com/oauth2/authorize?client_id=${applicationId}&scope=bot+applications.commands&permissions=${permissions}`
