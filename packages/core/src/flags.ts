import fs from "node:fs"
import path from "node:path"
import * as orm from "@ghom/orm"
import { ensureTable } from "./core-table.js"
import database from "./database.js"

export type FlaggedElementType =
  | "command"
  | "slash"
  | "listener"
  | "button"
  | "cron"

export interface FlagRow {
  element_type: string
  element_name: string
  guild_id: string | null
  enabled: boolean | number
}

const TABLE = "botts_feature_flags"

const table = new orm.Table({
  name: TABLE,
  description: "Feature flags of the bot elements",
  columns: (col) => ({
    id: col.increments(),
    element_type: col.string(32),
    element_name: col.string(),
    guild_id: col.string(32).nullable(),
    enabled: col.boolean(),
  }),
})

const flagKey = (type: string, name: string, guildId?: string | null) =>
  guildId ? `${type}:${name}:${guildId}` : `${type}:${name}`

/**
 * Feature flags, stored in database or in ".botts/flags.json" without database
 */
export class FeatureFlags {
  private cache?: Promise<Map<string, FlagRow>>

  private get file() {
    return path.join(process.cwd(), ".botts", "flags.json")
  }

  private async read(): Promise<Map<string, FlagRow>> {
    let rows: FlagRow[] = []

    if (database.isConnected) {
      if (await database.hasTable(TABLE))
        rows = await database.client<FlagRow>(TABLE).select("*")
    } else if (fs.existsSync(this.file)) {
      rows = JSON.parse(await fs.promises.readFile(this.file, "utf-8"))
    }

    return new Map(
      rows.map((row) => [
        flagKey(row.element_type, row.element_name, row.guild_id),
        row,
      ]),
    )
  }

  private load() {
    this.cache ??= this.read().catch((error) => {
      this.cache = undefined
      throw error
    })

    return this.cache
  }

  reset() {
    this.cache = undefined
  }

  async isEnabled(
    type: FlaggedElementType,
    name: string,
    guildId?: string | null,
  ): Promise<boolean> {
    let rows: Map<string, FlagRow>

    try {
      rows = await this.load()
    } catch (error) {
      console.error("Unable to read the feature flags", error)
      return true
    }

    const row =
      (guildId ? rows.get(flagKey(type, name, guildId)) : undefined) ??
      rows.get(flagKey(type, name))

    return row ? !!row.enabled : true
  }

  async describe(type: FlaggedElementType, name: string) {
    const rows = await this.load()
    const guildOverrides: Record<string, boolean> = {}

    for (const row of rows.values())
      if (
        row.guild_id &&
        row.element_type === type &&
        row.element_name === name
      )
        guildOverrides[row.guild_id] = !!row.enabled

    const global = rows.get(flagKey(type, name))

    return { enabled: global ? !!global.enabled : true, guildOverrides }
  }

  /**
   * Set a flag, or remove it with `null`
   */
  async set(
    type: FlaggedElementType,
    name: string,
    enabled: boolean | null,
    guildId?: string,
  ) {
    const rows = await this.load()
    const key = flagKey(type, name, guildId)
    const row: FlagRow | null =
      enabled === null
        ? null
        : {
            element_type: type,
            element_name: name,
            guild_id: guildId ?? null,
            enabled,
          }

    if (await ensureTable(table)) {
      const where = {
        element_type: type,
        element_name: name,
        guild_id: guildId ?? null,
      }

      await database.client(TABLE).where(where).delete()
      if (row) await database.client(TABLE).insert(row)
    }

    if (row) rows.set(key, row)
    else rows.delete(key)

    if (!database.isConnected) {
      await fs.promises.mkdir(path.dirname(this.file), { recursive: true })
      await fs.promises.writeFile(
        this.file,
        JSON.stringify([...rows.values()], null, 2),
      )
    }
  }

  async init() {
    await ensureTable(table)
    this.reset()
  }
}

export const flags = new FeatureFlags()
