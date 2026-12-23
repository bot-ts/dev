// Wire types of the dashboard REST API (prefix /api), shared with packages/core.
// Timestamps named `t` are epoch milliseconds; `*At` fields are ISO 8601 strings.
// Errors are returned as ApiErrorBody with a non-2xx status.

export interface ApiErrorBody {
  error: string
}

export interface OkResponse {
  ok: true
}

export interface LoginRequest {
  token: string
}

export interface LoginResponse {
  csrf: string
}

export interface MeResponse {
  authenticated: boolean
  csrf: string | null
}

export type PresenceStatus = "online" | "idle" | "dnd" | "invisible"

export type ActivityType =
  | "Playing"
  | "Streaming"
  | "Listening"
  | "Watching"
  | "Competing"
  | "Custom"

export interface Activity {
  type: ActivityType
  name: string
}

export interface Overview {
  bot: {
    id: string
    tag: string
    avatarURL: string | null
    status: PresenceStatus
    activity: Activity | null
  }
  /** milliseconds */
  uptime: number
  /** milliseconds */
  ping: number
  guildCount: number
  userCount: number
  /** bytes */
  memory: { rss: number; heapUsed: number; heapTotal: number }
  cpu: { percent: number }
  versions: {
    node?: string
    bun?: string
    deno?: string
    discordjs: string
    botts: string
  }
}

export type MetricsRange = "1h" | "24h" | "7d"

export interface MetricPoint {
  t: number
  /** percent */
  cpu: number
  /** bytes */
  rss: number
  /** milliseconds */
  ping: number
  /** count during the sample window */
  commands: number
  /** count during the sample window */
  events: number
}

export type ElementType = "command" | "slash" | "listener" | "button" | "cron"

export interface UsageStat {
  type: ElementType
  name: string
  count: number
  lastUsedAt: string | null
  errors: number
}

export type LogLevel = "info" | "success" | "warn" | "error"

/** Also the JSON payload of each `message` event of GET /api/logs/stream */
export interface LogLine {
  t: number
  level: LogLevel
  message: string
}

export interface Caches {
  discord: Record<string, number>
  orm: Record<string, number>
}

export interface BotElement {
  type: ElementType
  name: string
  description: string
  file: string | null
  native: boolean
  enabled: boolean
  guildOverrides: Record<string, boolean>
}

export interface ElementPatch {
  enabled?: boolean
  guildId?: string
  /** null removes the guild override */
  guildEnabled?: boolean | null
}

export interface Guild {
  id: string
  name: string
  iconURL: string | null
  memberCount: number
  permissions: string[]
  joinedAt: string
}

export interface BotPatch {
  username?: string
  /** data URL */
  avatar?: string
  status?: PresenceStatus
  activity?: Activity | null
}

export interface BotModule {
  name: string
  packageName: string | null
  version: string
  description: string
}

export interface ModuleInstallRequest {
  packageName: string
}

/** Body of a successful install or removal */
export interface ModuleOperationResponse {
  ok: true
  restartRequired: boolean
  name?: string
  version?: string
}

export interface DbColumn {
  name: string
  type: string
  primary: boolean
  nullable: boolean
}

export interface DbTable {
  name: string
  description: string
  columns: DbColumn[]
  count: number
}

export type DbRow = Record<string, unknown>

export interface DbRowsQuery {
  page: number
  pageSize: number
  /** "column" (ascending) or "column:desc" */
  orderBy?: string
}

export interface DbRows {
  rows: DbRow[]
  total: number
  page: number
  pageSize: number
}

export interface DbRowUpdate {
  where: DbRow
  values: DbRow
}

export interface DbRowDelete {
  where: DbRow
}

export interface SaasQuota {
  plan: "free" | "pro"
  creations: { used: number; included: number }
  modifications: { used: number; included: number }
}

export interface SaasStatus {
  linked: boolean
  account?: { name: string }
  botId?: string
  quota?: SaasQuota
}

export interface SaasModifyRequest {
  prompt: string
}

/** Body of both 202 and 402; checkoutUrl is only set on 402 */
export interface SaasModifyResponse {
  jobId: string
  checkoutUrl?: string
}

export type SaasJobStatus =
  | "awaiting_payment"
  | "queued"
  | "running"
  | "done"
  | "failed"

export interface VirtualFile {
  path: string
  content: string
}

export interface SaasJob {
  status: SaasJobStatus
  error?: string
  result?: {
    files: VirtualFile[]
    deleted: string[]
    /** local content of the modified and deleted files, added by the local proxy for the diff */
    original?: VirtualFile[]
  }
}

export interface SaasApplyResponse {
  written: string[]
  deleted: string[]
}
