import { afterAll, beforeAll, expect, test } from "bun:test"
import { closeOrphanSubscriptions } from "@/lib/billing/orphans"
import { getQuota } from "@/lib/billing/quota"
import { createTestDatabase, createUser } from "./db"

const DAY = 86_400_000

let database: Awaited<ReturnType<typeof createTestDatabase>>

beforeAll(async () => {
  database = await createTestDatabase()
})
afterAll(() => database.close())

const subscribe = async (userId: string, stripeSubscriptionId: string) =>
  database.db.subscription.create({
    data: {
      userId,
      stripeSubscriptionId,
      status: "active",
      currentPeriodStart: new Date(Date.now() - DAY),
      currentPeriodEnd: new Date(Date.now() + DAY),
      lastEventAt: new Date(),
    },
  })

test("closes only the subscriptions unknown to Stripe", async () => {
  const { id: userId } = await createUser(database.db)
  await subscribe(userId, "sub_test_mode")

  expect(
    await closeOrphanSubscriptions(database.db, userId, async () => true),
  ).toBe(0)
  expect((await getQuota(database.db, userId)).plan).toBe("pro")

  expect(
    await closeOrphanSubscriptions(database.db, userId, async () => false),
  ).toBe(1)
  expect((await getQuota(database.db, userId)).plan).toBe("free")
})

test("a failure of Stripe closes nothing", async () => {
  const { id: userId } = await createUser(database.db)
  await subscribe(userId, "sub_live")

  await expect(
    closeOrphanSubscriptions(database.db, userId, async () => {
      throw new Error("Stripe is down")
    }),
  ).rejects.toThrow("Stripe is down")
  expect((await getQuota(database.db, userId)).plan).toBe("pro")
})
