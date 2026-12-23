import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import database from "../src/database.js"
import { flags } from "../src/flags.js"
import { usage } from "../src/usage.js"

beforeAll(async () => {
  database.connect({
    tableLocation: "./missing",
    database: {
      client: "sqlite3",
      useNullAsDefault: true,
      connection: { filename: ":memory:" },
    },
  })

  await database.init()
})

afterAll(() => database.client.destroy())

describe("feature flags", () => {
  test("enables everything without creating the table", async () => {
    expect(await flags.isEnabled("command", "ping")).toBeTrue()
    expect(await database.hasTable("botts_feature_flags")).toBeFalse()
  })

  test("applies the global flags and the guild overrides", async () => {
    await flags.set("command", "ping", false)
    await flags.set("command", "ping", true, "1")

    for (const reload of [false, true]) {
      if (reload) flags.reset()

      expect(await flags.isEnabled("command", "ping")).toBeFalse()
      expect(await flags.isEnabled("command", "ping", "2")).toBeFalse()
      expect(await flags.isEnabled("command", "ping", "1")).toBeTrue()
      expect(await flags.isEnabled("slash", "ping")).toBeTrue()
    }

    expect(await flags.describe("command", "ping")).toEqual({
      enabled: false,
      guildOverrides: { "1": true },
    })
  })

  test("removes a flag with null", async () => {
    await flags.set("command", "ping", null, "1")
    flags.reset()

    expect(await flags.isEnabled("command", "ping", "1")).toBeFalse()
  })
})

describe("usage counters", () => {
  test("counts the calls and the errors, in database", async () => {
    await usage.persist()

    const options = {
      run: async (fail: boolean) => {
        if (fail) throw new Error("fail")
      },
    }

    usage.instrument(options, "command", "ping")

    await options.run(false)
    expect(options.run(true)).rejects.toThrow("fail")
    await Bun.sleep(1)
    await usage.flush()
    await options.run(false)

    const [stat] = await usage.list()

    expect(stat).toMatchObject({ name: "ping", count: 3, errors: 1 })

    await usage.stop()
  })
})
