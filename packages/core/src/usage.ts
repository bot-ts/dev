import * as orm from "@ghom/orm"
import { ensureTable } from "./core-table.js"
import database from "./database.js"
import type { FlaggedElementType } from "./flags.js"

export interface UsageStat {
  type: FlaggedElementType
  name: string
  count: number
  lastUsedAt: string | null
  errors: number
}

interface UsageRow {
  element_type: FlaggedElementType
  element_name: string
  count: number
  errors: number
  last_used_at: string | null
}

const TABLE = "botts_usage"
const FLUSH_INTERVAL = 60_000

const table = new orm.Table({
  name: TABLE,
  description: "Usage counters of the bot elements",
  columns: (col) => ({
    id: col.increments(),
    element_type: col.string(32),
    element_name: col.string(),
    count: col.integer(),
    errors: col.integer(),
    last_used_at: col.string(32).nullable(),
  }),
})

const instrumented = new WeakSet<object>()

export class UsageCounters {
  private pending = new Map<string, UsageStat>()
  private window = { commands: 0, events: 0 }
  private timer?: ReturnType<typeof setInterval>
  private flushing?: Promise<void>

  record(type: FlaggedElementType, name: string, failed = false) {
    const key = `${type}:${name}`
    const stat = this.pending.get(key) ?? {
      type,
      name,
      count: 0,
      errors: 0,
      lastUsedAt: null,
    }

    stat.count++
    if (failed) stat.errors++
    stat.lastUsedAt = new Date().toISOString()

    this.pending.set(key, stat)

    if (type === "listener") this.window.events++
    else if (type === "command" || type === "slash") this.window.commands++
  }

  /**
   * Call `run` and count its usage and failure
   */
  track<T>(type: FlaggedElementType, name: string, run: () => T): T {
    let result: T

    try {
      result = run()
    } catch (error) {
      this.record(type, name, true)
      throw error
    }

    if (result instanceof Promise)
      return result.then(
        (value) => {
          this.record(type, name)
          return value
        },
        (error) => {
          this.record(type, name, true)
          throw error
        },
      ) as T

    this.record(type, name)
    return result
  }

  instrument(
    options: { run: (...args: any[]) => any },
    type: FlaggedElementType,
    name: string,
  ) {
    const { run } = options

    if (instrumented.has(run)) return

    const counters = this
    const wrapper = function (this: unknown, ...args: any[]) {
      return counters.track(type, name, () => run.apply(this, args))
    }

    // the source of the original function is read by the cooldown check
    wrapper.toString = () => run.toString()

    instrumented.add(wrapper)
    options.run = wrapper
  }

  /**
   * Counters since the last call, used by the metrics
   */
  takeWindow() {
    const window = this.window
    this.window = { commands: 0, events: 0 }
    return window
  }

  async persist() {
    if (!(await ensureTable(table)) || this.timer) return

    this.timer = setInterval(() => {
      this.flush().catch((error) =>
        console.error("Unable to save the usage counters", error),
      )
    }, FLUSH_INTERVAL)

    this.timer.unref()
  }

  async stop() {
    clearInterval(this.timer)
    if (!this.timer) return
    this.timer = undefined
    await this.flush()
  }

  flush(): Promise<void> {
    this.flushing ??= this.save().finally(() => {
      this.flushing = undefined
    })

    return this.flushing
  }

  private async save() {
    if (!database.isConnected) return

    for (const [key, stat] of [...this.pending]) {
      this.pending.delete(key)

      const where = { element_type: stat.type, element_name: stat.name }
      const row = await database.client<UsageRow>(TABLE).where(where).first()

      if (row)
        await database
          .client<UsageRow>(TABLE)
          .where(where)
          .update({
            count: Number(row.count) + stat.count,
            errors: Number(row.errors) + stat.errors,
            last_used_at: stat.lastUsedAt,
          })
      else
        await database.client<UsageRow>(TABLE).insert({
          ...where,
          count: stat.count,
          errors: stat.errors,
          last_used_at: stat.lastUsedAt,
        })
    }
  }

  async list(): Promise<UsageStat[]> {
    const stats = new Map<string, UsageStat>()

    await this.flushing

    if (database.isConnected && (await database.hasTable(TABLE))) {
      for (const row of await database.client<UsageRow>(TABLE).select("*"))
        stats.set(`${row.element_type}:${row.element_name}`, {
          type: row.element_type,
          name: row.element_name,
          count: Number(row.count),
          errors: Number(row.errors),
          lastUsedAt: row.last_used_at,
        })
    }

    for (const [key, delta] of this.pending) {
      const stat = stats.get(key)

      stats.set(
        key,
        stat
          ? {
              ...stat,
              count: stat.count + delta.count,
              errors: stat.errors + delta.errors,
              lastUsedAt: delta.lastUsedAt,
            }
          : { ...delta },
      )
    }

    return [...stats.values()]
  }
}

export const usage = new UsageCounters()
