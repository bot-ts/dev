import type {
  BotElement,
  BotModule,
  DbRow,
  DbTable,
  Guild,
  LogLevel,
  LogLine,
  MetricPoint,
  MetricsRange,
  Overview,
  UsageStat,
  VirtualFile,
} from "../lib/types"

const now = Date.now()
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString()

const svg = (label: string, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="${color}"/><text x="48" y="60" font-family="sans-serif" font-size="36" text-anchor="middle" fill="white">${label}</text></svg>`,
  )}`

export const overview: Overview = {
  bot: {
    id: "1100000000000000001",
    tag: "Botty#4242",
    avatarURL: svg("B", "#5865f2"),
    status: "online",
    activity: { type: "Watching", name: "the servers" },
  },
  uptime: 93_784_000,
  ping: 42,
  guildCount: 4,
  userCount: 18_342,
  memory: { rss: 182_452_224, heapUsed: 74_448_896, heapTotal: 112_197_632 },
  cpu: { percent: 3.4 },
  versions: { bun: "1.3.13", discordjs: "14.22.1", botts: "8.0.0" },
}

export function metrics(range: MetricsRange): MetricPoint[] {
  const span = { "1h": 3600, "24h": 86_400, "7d": 604_800 }[range] * 1000
  const count = 120
  return Array.from({ length: count }, (_, i) => {
    const wave = Math.sin(i / 9) + Math.sin(i / 3.7) / 2
    return {
      t: now - span + (span / (count - 1)) * i,
      cpu: Math.max(0.4, 4 + wave * 2.5),
      rss: 172_000_000 + wave * 9_000_000 + i * 60_000,
      ping: Math.round(45 + wave * 8),
      commands: Math.max(0, Math.round(6 + wave * 4)),
      events: Math.max(0, Math.round(240 + wave * 90)),
    }
  })
}

export const stats: UsageStat[] = [
  ["slash", "ping", 1284, 2, 0],
  ["slash", "help", 932, 8, 0],
  ["command", "eval", 87, 340, 4],
  ["listener", "messageCreate.autoReact", 5421, 1, 12],
  ["button", "pagination", 418, 25, 0],
  ["cron", "daily-report", 31, 600, 1],
  ["slash", "poll", 204, 75, 0],
  ["command", "info", 12, 4000, 0],
].map(([type, name, count, minutes, errors]) => ({
  type: type as UsageStat["type"],
  name: String(name),
  count: Number(count),
  lastUsedAt: ago(Number(minutes)),
  errors: Number(errors),
}))

const element = (
  type: BotElement["type"],
  name: string,
  description: string,
  extra: Partial<BotElement> = {},
): BotElement => ({
  type,
  name,
  description,
  file: `src/${type === "slash" ? "slash" : `${type}s`}/${name}.ts`,
  native: false,
  enabled: true,
  guildOverrides: {},
  ...extra,
})

export const elements: BotElement[] = [
  element("command", "eval", "Evaluate TypeScript code", { native: true }),
  element("command", "info", "Show information about the bot"),
  element("slash", "ping", "Replies with pong", { native: true }),
  element("slash", "help", "List the available commands", { native: true }),
  element("slash", "poll", "Create a poll with buttons", {
    guildOverrides: { "200000000000000002": false },
  }),
  element("listener", "messageCreate.autoReact", "React to greetings", {
    enabled: false,
  }),
  element("button", "pagination", "Navigate between pages", { native: true }),
  element("cron", "daily-report", "Send the daily report", {
    file: "src/cron/daily-report.ts",
  }),
]

export const guilds: Guild[] = [
  ["200000000000000001", "TypeScript Lounge", 12_408, "#3178c6"],
  ["200000000000000002", "Bot Builders", 4231, ""],
  ["200000000000000003", "A very long community name for testing", 1650, ""],
  ["200000000000000004", "Friends", 53, "#16a34a"],
].map(([id, name, memberCount, color]) => ({
  id: String(id),
  name: String(name),
  iconURL: color ? svg(String(name)[0], String(color)) : null,
  memberCount: Number(memberCount),
  permissions: [
    "ViewChannel",
    "SendMessages",
    "ManageMessages",
    "EmbedLinks",
    "AddReactions",
  ],
  joinedAt: ago(Number(memberCount) * 40),
}))

export const modules: BotModule[] = [
  {
    name: "ai-assistant",
    packageName: "@ghom/bot.ts-module-ai-assistant",
    version: "1.2.0",
    description: "AI-powered bot manager",
  },
]

export const tables: (DbTable & { rows: DbRow[] })[] = [
  {
    name: "users",
    description: "Bot users",
    columns: [
      { name: "id", type: "integer", primary: true, nullable: false },
      { name: "username", type: "string", primary: false, nullable: false },
      { name: "score", type: "integer", primary: false, nullable: true },
      { name: "is_premium", type: "boolean", primary: false, nullable: false },
    ],
    count: 47,
    rows: Array.from({ length: 47 }, (_, i) => ({
      id: i + 1,
      username: `user_${String(i + 1).padStart(3, "0")}`,
      score: i % 7 === 3 ? null : (i * 137) % 1000,
      is_premium: i % 5 === 0,
    })),
  },
  {
    name: "botts_feature_flags",
    description: "Feature flags of the bot elements",
    columns: [
      { name: "element_type", type: "string", primary: true, nullable: false },
      { name: "element_name", type: "string", primary: true, nullable: false },
      { name: "enabled", type: "boolean", primary: false, nullable: false },
    ],
    count: 0,
    rows: [],
  },
]

const messages: [LogLevel, string][] = [
  ["success", "Logged in as Botty#4242"],
  ["info", "\u001b[36mloaded\u001b[0m slash command poll"],
  ["info", "Botty received /ping in TypeScript Lounge"],
  ["warn", "Rate limit approaching on POST /channels/:id/messages"],
  ["error", "DiscordAPIError[50013]: Missing Permissions"],
  ["info", "cron daily-report executed in 182ms"],
]

let sequence = 0

export function logLine(t = Date.now()): LogLine {
  const [level, message] = messages[sequence++ % messages.length]
  return { t, level, message }
}

export const logs: LogLine[] = Array.from({ length: 40 }, (_, i) =>
  logLine(now - (40 - i) * 4000),
)

const pingBefore = `import { SlashCommand } from "@ghom/bot.ts-core"

export default new SlashCommand({
  name: "ping",
  description: "Replies with pong",
  async run(interaction) {
    await interaction.reply("Pong!")
  },
})
`

export const jobResult: {
  files: VirtualFile[]
  deleted: string[]
  original: VirtualFile[]
} = {
  files: [
    {
      path: "src/slash/ping.ts",
      content: pingBefore.replace(
        '"Pong!"',
        // biome-ignore lint/suspicious/noTemplateCurlyInString: source code of the mocked file
        "`Pong! ${interaction.client.ws.ping}ms`",
      ),
    },
    {
      path: "src/slash/coinflip.ts",
      content: `import { SlashCommand } from "@ghom/bot.ts-core"

export default new SlashCommand({
  name: "coinflip",
  description: "Flip a coin",
  async run(interaction) {
    await interaction.reply(Math.random() < 0.5 ? "Heads" : "Tails")
  },
})
`,
    },
  ],
  deleted: ["src/commands/old.ts"],
  original: [
    { path: "src/slash/ping.ts", content: pingBefore },
    { path: "src/commands/old.ts", content: "// unused command\n" },
  ],
}
