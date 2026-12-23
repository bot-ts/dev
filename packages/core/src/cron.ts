import { styleText } from "node:util"
import cron from "node-cron"
import env from "./env.js"
import { flags } from "./flags.js"
import logger from "./logger.js"
import { usage } from "./usage.js"
import * as util from "./util.js"

export class CRON_Error extends Error {
  constructor(message: string) {
    super(message)
    this.name = "CRON_Error"
  }
}

export const cronList =
  new (class CronCollection extends util.ElementCollection<Cron> {
    constructor() {
      super("Cron")
    }

    override validate(cron: Cron): void | never {
      super.validate(cron)

      // cron has good format
      cronConfigToPattern(cron.options.schedule)

      Object.defineProperty(cron.options.run, "name", {
        value: util.generateDebugName({
          name: cron.options.name,
          type: "cron",
        }),
      })

      logger.log(
        `loaded cron ${styleText("blueBright", cron.options.name)}${
          cron.native ? ` ${styleText("green", "native")}` : ""
        } ${styleText("gray", cron.options.description)}`,
      )
    }
  })()

export interface CronOptions {
  name: string
  description: string
  schedule: CronIntervalKey | CronIntervalSimple | CronIntervalAdvanced
  runOnStart?: boolean
  run(this: Cron): unknown
}

export class Cron {
  readonly type = "cron" as const
  task?: ReturnType<typeof cron.schedule>
  native?: boolean
  filepath?: string

  ranCount = 0

  constructor(public options: CronOptions) {}

  async run() {
    this.ranCount++
    await this.options.run.bind(this)()
  }

  stop() {
    this.task?.stop()
  }

  /**
   * Stop the task and remove it from the scheduler, `start` creates a new one
   */
  destroy() {
    this.task?.destroy()
    this.task = undefined
  }

  start() {
    if (this.task) {
      this.task.start()
      return
    }

    this.task = cron.schedule(
      cronConfigToPattern(this.options.schedule),
      async () => {
        if (await flags.isEnabled("cron", this.options.name)) await this.run()
      },
      {
        name: this.options.name,
        timezone: env.BOT_TIMEZONE,
        logger: cronLogger,
      },
    )

    if (this.options.runOnStart)
      this.task.execute().catch((error: Error) => cronLogger.error(error))
  }
}

const cronLogger = {
  info: (message: string) => logger.log(`cron: ${message}`),
  warn: (message: string) => logger.warn(`cron: ${message}`),
  error: (message: string | Error, error?: Error) =>
    logger.error(error ?? message, "cron"),
  debug: () => undefined,
}

export enum CronDayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6,
}

export enum CronMonth {
  January = 1,
  February = 2,
  March = 3,
  April = 4,
  May = 5,
  June = 6,
  July = 7,
  August = 8,
  September = 9,
  October = 10,
  November = 11,
  December = 12,
}

export type CronIntervalKey =
  | "secondly"
  | "minutely"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"

export interface CronIntervalSimple {
  type: "second" | "minute" | "hour" | "day" | "week" | "month" | "year"
  duration: number
}

/**
 * @property second from 0 to 59, or "*" for each
 * @property minute from 0 to 59, or "*" for each
 * @property hour from 0 to 23, or "*" for each
 * @property dayOfMonth from 1 to 31, or "*" for each
 * @property month from 1 to 12, or "*" for each
 * @property dayOfWeek from 0 (Sunday) to 6 (Saturday), or "*" for each
 */
export interface CronIntervalAdvanced {
  second?: number | "*"
  minute?: number | "*"
  hour?: number | "*"
  dayOfMonth?: number | "*"
  month?: CronMonth | "*"
  dayOfWeek?: CronDayOfWeek | "*"
}

export function cronConfigToPattern(config: CronOptions["schedule"]): string {
  if (typeof config === "string") return cronKeyToPattern(config)

  if ("type" in config) return cronSimpleToPattern(config)

  if (
    typeof config.dayOfMonth === "number" &&
    (config.dayOfMonth < 1 || config.dayOfMonth > 31)
  )
    throw new CRON_Error("Invalid day of month")

  if (typeof config.hour === "number" && (config.hour < 0 || config.hour > 23))
    throw new CRON_Error("Invalid hour")

  if (
    typeof config.minute === "number" &&
    (config.minute < 0 || config.minute > 59)
  )
    throw new CRON_Error("Invalid minute")

  if (
    typeof config.second === "number" &&
    (config.second < 0 || config.second > 59)
  )
    throw new CRON_Error("Invalid second")

  return `${config.second ?? "*"} ${config.minute ?? "*"} ${config.hour ?? "*"} ${
    config.dayOfMonth ?? "*"
  } ${config.month ?? "*"} ${config.dayOfWeek ?? "*"}`
}

export function cronKeyToPattern(key: CronIntervalKey): string {
  switch (key) {
    case "secondly":
      return "* * * * * *"
    case "minutely":
      return "0 * * * * *"
    case "hourly":
      return "0 0 * * * *"
    case "daily":
      return "0 0 0 * * *"
    case "weekly":
      return "0 0 0 * * 0"
    case "monthly":
      return "0 0 0 1 * *"
    case "yearly":
      return "0 0 0 1 1 *"
    default:
      throw new CRON_Error("Invalid cron key")
  }
}

export function cronSimpleToPattern(simple: CronIntervalSimple): string {
  if (!simple.duration || simple.duration < 0)
    throw new CRON_Error("Invalid cron's schedule duration")

  switch (simple.type) {
    case "second":
      return `*/${simple.duration} * * * * *`
    case "minute":
      return `0 */${simple.duration} * * * *`
    case "hour":
      return `0 0 */${simple.duration} * * *`
    case "day":
      return `0 0 0 */${simple.duration} * *`
    case "week":
      return `0 0 0 * * */${simple.duration}`
    case "month":
      return `0 0 0 1 */${simple.duration} *`
    case "year":
      return `0 0 0 1 1 */${simple.duration}`
    default:
      throw new CRON_Error("Invalid cron simple type")
  }
}

export const cronHandler = util.createHandler<Cron>({
  directory: "cron",
  expectedClass: Cron,
  onLoad: (_filepath, cron) => {
    usage.instrument(cron.options, "cron", cron.options.name)
    cronList.add(cron)
  },
  onRemove: (_filepath, cron) => {
    cron.destroy()
    cronList.delete(cron.options.name)
  },
})
