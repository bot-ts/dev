import { stripVTControlCharacters } from "node:util"
import type { Logger } from "@ghom/logger"

export type LogLevel = "info" | "success" | "warn" | "error"

export interface LogLine {
  t: number
  level: LogLevel
  message: string
}

const MAX_LINES = 1000
const MAX_LENGTH = 4000

export class LogBuffer {
  private lines: LogLine[] = []
  private subscribers = new Set<(line: LogLine) => void>()

  push(level: LogLevel, text: string) {
    const line: LogLine = {
      t: Date.now(),
      level,
      message: redact(stripVTControlCharacters(text)).slice(0, MAX_LENGTH),
    }

    this.lines.push(line)

    if (this.lines.length > MAX_LINES) this.lines.shift()

    for (const subscriber of this.subscribers) subscriber(line)
  }

  since(t = 0): LogLine[] {
    return this.lines.filter((line) => line.t > t)
  }

  subscribe(subscriber: (line: LogLine) => void): () => void {
    this.subscribers.add(subscriber)
    return () => {
      this.subscribers.delete(subscriber)
    }
  }
}

export function redact(text: string): string {
  let output = text.replace(/token=[\w-]+/g, "token=***")

  for (const secret of [
    process.env.BOT_TOKEN,
    process.env.DASHBOARD_SECRET,
    process.env.DB_PASSWORD,
  ])
    if (secret && secret.length > 7) output = output.replaceAll(secret, "***")

  return output
}

export const logBuffer = new LogBuffer()

const captured = new WeakSet<Logger>()

export function captureLogger(logger: Logger) {
  if (captured.has(logger)) return

  captured.add(logger)

  const log = logger.log.bind(logger)
  const warn = logger.warn.bind(logger)
  const success = logger.success.bind(logger)
  const error = logger.error.bind(logger)

  logger.log = (text) => {
    logBuffer.push("info", String(text))
    log(text)
  }

  logger.warn = (text) => {
    logBuffer.push("warn", String(text))
    warn(text)
  }

  logger.success = (text) => {
    logBuffer.push("success", String(text))
    success(text)
  }

  logger.error = (text, path, full) => {
    const message =
      text instanceof Error
        ? ((full ? text.stack : undefined) ?? text.message)
        : String(text)

    logBuffer.push("error", path ? `${path} ${message}` : message)
    error(text, path, full)
  }
}
