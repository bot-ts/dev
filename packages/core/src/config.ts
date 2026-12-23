// system file, please don't modify it

import type * as discord from "discord.js"
import type * as zod from "zod"

import type * as command from "./command.js"
import type * as logger from "./logger.js"
import type * as pagination from "./pagination.js"
import type * as util from "./util.js"

export interface ConfigOptions<ZodSchema extends zod.ZodType> {
  /**
   * Options for the Discord Client constructor
   */
  client: discord.ClientOptions

  /**
   * Custom Zod schema for custom values in the .env file
   */
  envSchema: ZodSchema

  /**
   * Custom permissions for the bot invitation link
   */
  permissions: discord.PermissionResolvable[]

  /**
   * Ignore bots messages for textual commands if enabled
   * @default false
   */
  ignoreBots?: boolean

  /**
   * Add a source link to the help command and make possible
   * to show the source code of any command if enabled
   * @default false
   */
  openSource?: boolean

  /**
   * Get the prefix for the bot from a message object
   * (using a database or cache for example)
   * @default () => env.BOT_PREFIX
   */
  getPrefix?: (message: command.UnknownMessage) => Promise<string> | string

  /**
   * Custom help command for textual commands
   * @default command.sendCommandDetails
   */
  detailCommand?: (
    message: command.UnknownMessage,
    command: command.ICommand,
  ) => Promise<util.SystemMessage> | util.SystemMessage

  /**
   * Custom help command for slash commands
   * @default slash.sendSlashCommandDetails
   */
  detailSlashCommand?: (
    interaction: discord.ChatInputCommandInteraction,
    command: discord.ApplicationCommand,
  ) => Promise<util.SystemMessage> | util.SystemMessage

  /**
   * Custom emotes for the paginator (use guild emojis IDs or web emotes)
   * @default { first: "⏮️", back: "◀️", next: "▶️", last: "⏭️" }
   */
  paginatorEmojis?: pagination.PaginatorEmojis

  /**
   * Custom emotes for system messages (use guild emojis IDs or web emotes)
   * @default { error: "❌", success: "✅", warning: "⚠️", loading: "⏳" }
   */
  systemEmojis?: Partial<util.SystemEmojis>

  /**
   * Custom messages for the system
   * @default `${systemEmoji} ${content}`
   */
  systemMessages?: (
    type: util.SystemMessageType,
    data: string | util.SystemMessageOptions | Error,
    client: discord.Client,
  ) => Promise<util.SystemMessage>

  /**
   * Custom options for the system logger
   * @default <pre>{
   *   pattern: app.defaultLoggerPattern,
   *   colors: app.defaultLoggerColors,
   *   renders: app.defaultLoggerRenders
   * }</pre>
   */
  logger?: logger.LoggerOptions

  /**
   * `@ghom/orm`'s default cache expiration time in milliseconds
   */
  ormCaching?: number

  /**
   * Local web dashboard served by the bot
   * @default { enabled: false }
   */
  dashboard?: DashboardOptions
}

export interface DashboardOptions {
  enabled: boolean
  /** @default 3170 */
  port?: number
  /**
   * A non loopback host requires `allowRemote`
   * @default "127.0.0.1"
   */
  host?: string
  /** @default false */
  allowRemote?: boolean
  saas?: {
    enabled: boolean
    /** @default "https://bot-ts.ghom.fr" */
    url?: string
  }
  modules?: {
    /**
     * Allow to install and remove modules from the dashboard
     * @default true
     */
    install: boolean
  }
}

export class Config<ZodSchema extends zod.ZodType> {
  constructor(public readonly options: ConfigOptions<ZodSchema>) {}
}
