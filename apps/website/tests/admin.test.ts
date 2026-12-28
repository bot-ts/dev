import { afterAll, beforeAll, expect, test } from "bun:test"
import { isAdmin } from "@/lib/admin/access"
import { countByDay, dayOf, parseMonth, shiftMonth } from "@/lib/admin/month"
import { readOnly, readReport } from "@/lib/admin/report"
import { summarize, type Transaction } from "@/lib/admin/revenue"
import { isRobot, recordVisit } from "@/lib/admin/visits"
import { createTestDatabase, createUser } from "./db"

let database: Awaited<ReturnType<typeof createTestDatabase>>
const now = new Date("2026-12-28T12:00:00Z")

beforeAll(async () => {
  database = await createTestDatabase()
})

afterAll(() => database.close())

test("only the configured provider account is admin", async () => {
  const { db } = database
  const owner = await createUser(db)
  const other = await createUser(db, "Eve")
  await db.account.createMany({
    data: [
      { userId: owner.id, provider: "github", providerAccountId: "42" },
      // the same number at another provider is someone else
      { userId: other.id, provider: "discord", providerAccountId: "42" },
      { userId: other.id, provider: "github", providerAccountId: "421" },
    ].map((account) => ({ ...account, type: "oauth" })),
  })

  expect(await isAdmin(db, owner.id, "github:42")).toBe(true)
  expect(await isAdmin(db, other.id, "github:42")).toBe(false)
  for (const accounts of ["", " ", "42", "github:", "github", undefined]) {
    expect(await isAdmin(db, owner.id, accounts)).toBe(false)
  }
})

test("the months follow the time of Paris", () => {
  const winter = parseMonth("2026-01", now)
  expect(winter.start.toISOString()).toBe("2025-12-31T23:00:00.000Z")
  const summer = parseMonth("2026-07", now)
  expect(summer.start.toISOString()).toBe("2026-06-30T22:00:00.000Z")
  expect(summer.end.toISOString()).toBe("2026-07-31T22:00:00.000Z")
  expect(summer.days).toHaveLength(31)
  expect(parseMonth("2028-02", new Date("2028-03-01")).days).toHaveLength(29)
  expect(dayOf(summer.start)).toBe("2026-07-01")
  expect(shiftMonth("2026-12", 1)).toBe("2027-01")

  for (const invalid of ["2027-01", "2026-13", "x", ["2026-01"], undefined]) {
    expect(parseMonth(invalid, now).id).toBe("2026-12")
  }
  expect(countByDay(["a", "b"], [{ day: "b", value: 2 }])).toEqual([
    { day: "a", value: 0 },
    { day: "b", value: 2 },
  ])
})

test("the revenue takes off the fees and the refunds, not the payouts", () => {
  const transaction = (
    reporting_category: string,
    amount: number,
    fee = 0,
  ): Transaction => ({
    reporting_category,
    amount,
    fee,
    net: amount - fee,
    created: 0,
    currency: "eur",
  })

  expect(
    summarize([
      transaction("charge", 500, 33),
      transaction("charge", 100, 27),
      transaction("refund", -100),
      transaction("fee", -10),
      transaction("payout", -400),
    ]),
  ).toEqual({ payments: 2, gross: 600, fees: 70, returned: 100, net: 430 })
})

test("Postgres refuses the writes of the dashboard", async () => {
  const { db } = database
  const { id } = await createUser(db)

  await expect(
    readOnly(db, (tx) => tx.user.delete({ where: { id } })),
  ).rejects.toThrow(/read-only/)
  await expect(
    readOnly(db, (tx) => tx.$executeRaw`DELETE FROM "User"`),
  ).rejects.toThrow(/read-only/)
  expect(await db.user.count({ where: { id } })).toBe(1)
})

test("the visits are only totals", async () => {
  const { db } = database
  await recordVisit(db, { path: "/", source: "" }, now)
  await recordVisit(db, { path: "/", source: "www.Example.com" }, now)
  await recordVisit(db, { path: "/docs" }, now)
  await recordVisit(db, { path: "/", source: "<script>" }, now)

  const { audience } = await readReport(db, parseMonth("2026-12", now))
  expect(audience.pages).toEqual([
    { name: "/", value: 3 },
    { name: "/docs", value: 1 },
  ])
  expect(audience.visits).toBe(3)
  expect(audience.sources.map(({ name }) => name).sort()).toEqual([
    "direct",
    "example.com",
    "other",
  ])
  expect(audience.views.at(27)).toEqual({ day: "2026-12-28", value: 4 })

  for (let index = 0; index < 110; index++) {
    await recordVisit(db, { path: "/", source: `site${index}.com` }, now)
  }
  expect(
    await db.siteStat.count({ where: { kind: "source" } }),
  ).toBeLessThanOrEqual(101)
})

test("the robots are not counted", () => {
  const from = (agent: string) =>
    isRobot(new Request("http://a", { headers: { "user-agent": agent } }))
  expect(from("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true)
  expect(from("")).toBe(true)
  expect(from("Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari")).toBe(
    false,
  )
})

test("the report counts the jobs and hides the private data", async () => {
  const { db } = database
  const user = await db.user.create({
    data: { name: "Bob", email: "bob@example.com" },
  })
  const job = {
    userId: user.id,
    type: "create",
    billing: "payment",
    prompt: "secret idea",
    createdAt: now,
    startedAt: now,
  } as const
  await db.job.createMany({
    data: [
      { ...job, status: "done", finishedAt: new Date(now.getTime() + 90_000) },
      { ...job, status: "failed", finishedAt: now },
      { ...job, status: "failed", startedAt: null },
      {
        ...job,
        status: "running",
        startedAt: new Date(now.getTime() - 3_600_000),
      },
    ],
  })

  const report = await readReport(
    db,
    parseMonth("2026-12", now),
    now.getTime() + 100_000,
  )

  expect(report.activity).toMatchObject({
    created: 1,
    failed: 1,
    duration: 90_000,
  })
  expect(report.health).toMatchObject({ done: 1, failed: 1, stuck: 1 })
  expect(report.tables.find(({ name }) => name === "Job")?.rows).toBe(4)
  expect(report.tables.every(({ bytes }) => bytes > 0)).toBe(true)
  expect(JSON.stringify(report)).not.toMatch(/bob@example|secret idea/)
})
