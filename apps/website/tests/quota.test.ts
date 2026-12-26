import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import {
  buildQuota,
  getQuota,
  isActivePeriod,
  isCovered,
} from "@/lib/billing/quota"
import { createJob } from "@/lib/jobs/create"
import { createTestDatabase, createUser, subscribe } from "./db"

const start = new Date("2026-03-01T10:00:00Z")
const end = new Date("2026-04-01T10:00:00Z")
const middle = new Date("2026-03-15T00:00:00Z")
const period = {
  status: "active",
  currentPeriodStart: start,
  currentPeriodEnd: end,
}

describe("pure rules", () => {
  test("nothing is included without subscription", () => {
    const quota = buildQuota(null, { creations: 0, modifications: 0 })

    expect(quota.plan).toBe("free")
    expect(isCovered(quota, "create")).toBe(false)
    expect(isCovered(quota, "modify")).toBe(false)
  })

  test("10 creations and 10 modifications are included", () => {
    const at = (creations: number, modifications: number) =>
      buildQuota(period, { creations, modifications })

    expect(isCovered(at(9, 0), "create")).toBe(true)
    expect(isCovered(at(10, 0), "create")).toBe(false)
    expect(isCovered(at(10, 9), "modify")).toBe(true)
    expect(isCovered(at(0, 10), "modify")).toBe(false)
  })

  test("the period is half open", () => {
    const before = new Date(start.getTime() - 1)

    expect(isActivePeriod(period, before)).toBe(false)
    expect(isActivePeriod(period, start)).toBe(true)
    expect(isActivePeriod(period, new Date(end.getTime() - 1))).toBe(true)
    expect(isActivePeriod(period, end)).toBe(false)
  })

  test("only active and trialing subscriptions count", () => {
    for (const status of ["past_due", "canceled", "unpaid", "incomplete"]) {
      expect(isActivePeriod({ ...period, status }, middle)).toBe(false)
    }

    expect(isActivePeriod({ ...period, status: "trialing" }, middle)).toBe(true)
  })
})

describe("usage of the period", () => {
  let database: Awaited<ReturnType<typeof createTestDatabase>>

  beforeAll(async () => {
    database = await createTestDatabase()
  })
  afterAll(() => database.close())

  const addJobs = (
    userId: string,
    count: number,
    data: {
      type?: "create" | "modify"
      botId?: string
      createdAt?: Date
      status?: "done" | "failed" | "queued" | "running"
      billing?: "subscription" | "payment"
    } = {},
  ) =>
    database.db.job.createMany({
      data: Array.from({ length: count }, () => ({
        userId,
        prompt: "x",
        type: "create" as const,
        status: "done" as const,
        billing: "subscription" as const,
        createdAt: middle,
        ...data,
      })),
    })

  const addBot = (userId: string) =>
    database.db.bot.create({ data: { userId, name: "bot" } })

  test("counts covered jobs of the period, per bot for modifications", async () => {
    const { db } = database
    const user = await createUser(db)
    await subscribe(db, user.id, start, end)
    const first = await addBot(user.id)
    const second = await addBot(user.id)

    await addJobs(user.id, 2)
    await addJobs(user.id, 1, { status: "queued" })
    await addJobs(user.id, 3, { status: "failed" })
    await addJobs(user.id, 4, { billing: "payment" })
    await addJobs(user.id, 1, { createdAt: start })
    await addJobs(user.id, 1, { createdAt: new Date(start.getTime() - 1) })
    await addJobs(user.id, 1, { createdAt: end })
    await addJobs(user.id, 10, { type: "modify", botId: first.id })
    await addJobs(user.id, 3, { type: "modify", botId: second.id })

    const quota = await getQuota(db, user.id, first.id, middle)

    expect(quota.creations.used).toBe(4)
    expect(quota.modifications.used).toBe(10)
    expect(isCovered(quota, "modify")).toBe(false)

    const other = await getQuota(db, user.id, second.id, middle)

    expect(other.modifications.used).toBe(3)
    expect(isCovered(other, "modify")).toBe(true)
  })

  test("only the first 10 failures of a period are free", async () => {
    const { db } = database
    const user = await createUser(db)
    await subscribe(db, user.id, start, end)
    const bot = await addBot(user.id)
    const used = async () => {
      const quota = await getQuota(db, user.id, bot.id, middle)
      return [quota.creations.used, quota.modifications.used]
    }

    await addJobs(user.id, 10, { status: "failed" })
    expect(await used()).toEqual([0, 0])
    await addJobs(user.id, 2, {
      type: "modify",
      botId: bot.id,
      status: "failed",
    })
    expect(await used()).toEqual([2, 2])
  })

  test("the next period starts from zero", async () => {
    const { db } = database
    const user = await createUser(db)
    const subscription = await subscribe(db, user.id, start, end)
    await addJobs(user.id, 10)

    expect(isCovered(await getQuota(db, user.id, null, middle), "create")).toBe(
      false,
    )
    // renewal not received yet: not covered rather than granting a free period
    expect((await getQuota(db, user.id, null, end)).plan).toBe("free")

    await db.subscription.update({
      where: { id: subscription.id },
      data: {
        currentPeriodStart: end,
        currentPeriodEnd: new Date("2026-05-01T10:00:00Z"),
      },
    })

    const quota = await getQuota(db, user.id, null, end)
    expect(quota.creations.used).toBe(0)
    expect(isCovered(quota, "create")).toBe(true)
  })

  test("job creation picks the billing and deleting a bot gives nothing back", async () => {
    const { db } = database
    const user = await createUser(db)
    const checkouts: string[] = []
    const create = () =>
      createJob(
        db,
        {
          userId: user.id,
          type: "create",
          prompt: "a bot",
          options: {
            runtime: "node",
            packageManager: "npm",
            database: "auto",
          },
        },
        {
          createCheckout: async (job) => {
            checkouts.push(job.id)
            return { sessionId: `cs_${job.id}`, url: "https://stripe.test" }
          },
          now: () => middle,
        },
      )

    const unpaid = await create()
    expect(unpaid.job.status).toBe("awaiting_payment")
    expect(unpaid.job.billing).toBe("payment")
    expect(unpaid.checkoutUrl).toBe("https://stripe.test")
    await db.job.delete({ where: { id: unpaid.job.id } })

    await subscribe(db, user.id, start, end)
    await addJobs(user.id, 9)

    const covered = await create()
    expect(covered.job.status).toBe("queued")
    expect(covered.job.billing).toBe("subscription")

    const eleventh = await create()
    expect(eleventh.job.status).toBe("awaiting_payment")
    expect(checkouts).toHaveLength(2)

    const bot = await addBot(user.id)
    await db.job.update({
      where: { id: covered.job.id },
      data: { botId: bot.id, status: "done" },
    })
    await db.bot.delete({ where: { id: bot.id } })

    expect((await getQuota(db, user.id, null, middle)).creations.used).toBe(10)
  })

  test("concurrent creations cannot exceed the quota", async () => {
    const { db } = database
    const user = await createUser(db)
    await subscribe(db, user.id)
    await addJobs(user.id, 9, { createdAt: new Date(Date.now() - 7_200_000) })

    const results = await Promise.all(
      [1, 2].map(() =>
        createJob(
          db,
          {
            userId: user.id,
            type: "create",
            prompt: "a bot",
            options: {
              runtime: "node",
              packageManager: "npm",
              database: "auto",
            },
          },
          {
            createCheckout: async (job) => ({
              sessionId: job.id,
              url: "https://stripe.test",
            }),
          },
        ),
      ),
    )

    expect(results.map((result) => result.job.status).sort()).toEqual([
      "awaiting_payment",
      "queued",
    ])
  })

  test("a failed checkout leaves no job behind", async () => {
    const { db } = database
    const user = await createUser(db)

    await expect(
      createJob(
        db,
        {
          userId: user.id,
          type: "create",
          prompt: "a bot",
          options: { runtime: "bun", packageManager: "bun", database: "auto" },
        },
        {
          createCheckout: async () => {
            throw new Error("down")
          },
        },
      ),
    ).rejects.toThrow("down")
    expect(await db.job.count({ where: { userId: user.id } })).toBe(0)
  })

  test("refuses Discord tokens", async () => {
    const { db } = database
    const user = await createUser(db)
    const token = `M${"a".repeat(25)}.${"b".repeat(6)}.${"c".repeat(38)}`

    await expect(
      createJob(
        db,
        {
          userId: user.id,
          type: "create",
          prompt: `use ${token}`,
          options: { runtime: "bun", packageManager: "bun", database: "auto" },
        },
        {
          createCheckout: async () => ({ sessionId: "", url: "" }),
        },
      ),
    ).rejects.toThrow("token")
  })
})
