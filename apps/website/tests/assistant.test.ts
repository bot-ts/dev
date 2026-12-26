import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { parseBlocks, parseInline, safeHref } from "@/lib/assistant/markdown"
import { consumeQuestion, visitorOf } from "@/lib/assistant/usage"
import { siteUrl } from "@/lib/site"
import { createTestDatabase } from "./db"

const from = (address: string) =>
  new Request("http://localhost", { headers: { "x-real-ip": address } })

describe("daily limits", () => {
  let context: Awaited<ReturnType<typeof createTestDatabase>>
  const max = { visitor: 2, site: 3 }
  const now = new Date("2026-03-01T10:00:00Z")

  beforeAll(async () => {
    context = await createTestDatabase()
  })
  afterAll(() => context.close())

  test("a visitor, then the whole site, is stopped until the next day", async () => {
    const ask = (address: string, date = now) =>
      consumeQuestion(context.db, from(address), { now: date, max })

    await ask("1.1.1.1")
    await ask("1.1.1.1")
    expect(ask("1.1.1.1")).rejects.toMatchObject({ status: 429 })
    await ask("2.2.2.2")
    expect(ask("3.3.3.3")).rejects.toMatchObject({ status: 429 })

    await ask("1.1.1.1", new Date("2026-03-02T00:00:00Z"))
    expect(
      await context.db.assistantUsage.count({ where: { day: "2026-03-01" } }),
    ).toBe(0)
  })

  test("the address is not stored", () => {
    expect(visitorOf(from("1.1.1.1"), "2026-03-01")).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe("answers", () => {
  test("only known links are clickable", () => {
    expect(safeHref("/docs/installation")).toBe("/docs/installation")
    expect(safeHref(`${siteUrl}/pricing`)).toBe("/pricing")
    for (const href of [
      "javascript:alert(1)",
      "https://example.com",
      "//example.com/docs",
    ]) {
      expect(safeHref(href)).toBeNull()
    }
    expect(parseInline("[here](https://example.com)")).toEqual([
      { type: "text", text: "here" },
    ])
  })

  test("blocks are split", () => {
    expect(
      parseBlocks("Do this:\n1. one\n2. two\n\n```sh\nbot new\n```\nDone"),
    ).toEqual([
      { type: "text", text: "Do this:" },
      { type: "list", ordered: true, items: ["one", "two"] },
      { type: "code", text: "bot new" },
      { type: "text", text: "Done" },
    ])
  })
})
