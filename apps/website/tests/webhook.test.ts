import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import Stripe from "stripe"
import { getQuota } from "@/lib/billing/quota"
import { handleStripeEvent } from "@/lib/billing/webhook"
import { createTestDatabase, createUser } from "./db"

const stripe = new Stripe("sk_test_fake")
const secret = "whsec_test"

/** Sign and verify as the route does */
async function event(
  id: string,
  type: string,
  object: unknown,
  created = 1000,
) {
  const payload = JSON.stringify({
    id,
    object: "event",
    type,
    created,
    data: { object },
  })
  const header = await stripe.webhooks.generateTestHeaderStringAsync({
    payload,
    secret,
  })

  return stripe.webhooks.constructEventAsync(payload, header, secret)
}

const seconds = (date: number) => Math.floor(date / 1000)

const subscription = (status = "active", id = "sub_1") => ({
  id,
  customer: "cus_1",
  status,
  cancel_at_period_end: false,
  metadata: {},
  items: {
    data: [
      {
        current_period_start: seconds(Date.now() - 86_400_000),
        current_period_end: seconds(Date.now() + 86_400_000),
      },
    ],
  },
})

const dependencies = {
  retrieveSubscription: async () =>
    subscription() as unknown as Stripe.Subscription,
}

describe("Stripe webhooks", () => {
  let database: Awaited<ReturnType<typeof createTestDatabase>>
  let userId: string

  beforeAll(async () => {
    database = await createTestDatabase()
    userId = (await createUser(database.db)).id
    await database.db.user.update({
      where: { id: userId },
      data: { stripeCustomerId: "cus_1" },
    })
  })
  afterAll(() => database.close())

  const handle = async (...args: Parameters<typeof event>) =>
    handleStripeEvent(database.db, await event(...args), dependencies)

  const pendingJob = (stripeSessionId: string) =>
    database.db.job.create({
      data: {
        userId,
        type: "create",
        status: "awaiting_payment",
        billing: "payment",
        prompt: "a bot",
        stripeSessionId,
      },
    })

  const session = (id: string, jobId: string, payment_status = "paid") => ({
    id,
    mode: "payment",
    payment_status,
    amount_total: 100,
    currency: "eur",
    metadata: { jobId },
  })

  test("rejects a wrong signature", async () => {
    const header = await stripe.webhooks.generateTestHeaderStringAsync({
      payload: "{}",
      secret: "whsec_other",
    })

    await expect(
      stripe.webhooks.constructEventAsync("{}", header, secret),
    ).rejects.toThrow()
  })

  test("a paid checkout queues the job exactly once", async () => {
    const job = await pendingJob("cs_1")
    const args = [
      "evt_1",
      "checkout.session.completed",
      session("cs_1", job.id),
    ] as const

    expect(await handle(...args)).toEqual({
      duplicate: false,
      runJobId: job.id,
    })

    await database.db.job.update({
      where: { id: job.id },
      data: { status: "done" },
    })

    expect(await handle(...args)).toEqual({
      duplicate: true,
      runJobId: undefined,
    })
    expect(
      (await database.db.job.findUniqueOrThrow({ where: { id: job.id } }))
        .status,
    ).toBe("done")
    expect(await database.db.payment.count({ where: { jobId: job.id } })).toBe(
      1,
    )
  })

  test("concurrent deliveries run the job once", async () => {
    const job = await pendingJob("cs_2")
    const signed = await event(
      "evt_2",
      "checkout.session.completed",
      session("cs_2", job.id),
    )
    const results = await Promise.all(
      [1, 2].map(() => handleStripeEvent(database.db, signed, dependencies)),
    )

    expect(results.filter((result) => result.runJobId)).toHaveLength(1)
  })

  test("an unpaid session does not queue, an expired one fails", async () => {
    const job = await pendingJob("cs_3")

    expect(
      await handle(
        "evt_3",
        "checkout.session.completed",
        session("cs_3", job.id, "unpaid"),
      ),
    ).toEqual({ duplicate: false, runJobId: undefined })

    await handle(
      "evt_4",
      "checkout.session.expired",
      session("cs_3", job.id, "unpaid"),
    )

    expect(
      (await database.db.job.findUniqueOrThrow({ where: { id: job.id } }))
        .status,
    ).toBe("failed")
  })

  test("keeps the subscription in sync, ignoring older events", async () => {
    await handle("evt_5", "customer.subscription.created", subscription(), 2000)
    expect((await getQuota(database.db, userId)).plan).toBe("pro")

    await handle(
      "evt_6",
      "customer.subscription.deleted",
      subscription("canceled"),
      3000,
    )
    await handle(
      "evt_7",
      "customer.subscription.updated",
      subscription("active"),
      2500,
    )

    expect((await getQuota(database.db, userId)).plan).toBe("free")
    expect(await database.db.subscription.count()).toBe(1)
  })

  test("a cancellation scheduled from the portal is kept", async () => {
    await handle(
      "evt_cancel",
      "customer.subscription.updated",
      { ...subscription(), cancel_at: seconds(Date.now() + 86_400_000) },
      3500,
    )

    const saved = await database.db.subscription.findFirstOrThrow()
    expect(saved.cancelAtPeriodEnd).toBe(true)
    expect((await getQuota(database.db, userId)).plan).toBe("pro")
  })

  test("invoice.paid records the payment and syncs", async () => {
    await handle(
      "evt_8",
      "invoice.paid",
      {
        id: "in_1",
        customer: "cus_1",
        amount_paid: 500,
        currency: "eur",
        parent: { subscription_details: { subscription: "sub_1" } },
      },
      4000,
    )

    expect((await getQuota(database.db, userId)).plan).toBe("pro")
    expect(
      await database.db.payment.findUnique({ where: { reference: "in_1" } }),
    ).toMatchObject({ kind: "subscription", amount: 500 })

    await handle(
      "evt_renewal",
      "invoice.paid",
      {
        id: "in_renewal",
        customer: "cus_1",
        amount_paid: 500,
        currency: "eur",
        billing_reason: "subscription_cycle",
        parent: { subscription_details: { subscription: "sub_1" } },
      },
      4001,
    )
    expect(
      await database.db.payment.findUnique({
        where: { reference: "in_renewal" },
      }),
    ).toMatchObject({ kind: "renewal" })
  })

  test("a failing event is not marked as processed", async () => {
    const signed = await event("evt_9", "invoice.paid", {
      customer: "cus_1",
      parent: { subscription_details: { subscription: "sub_1" } },
    })

    await expect(
      handleStripeEvent(database.db, signed, {
        retrieveSubscription: async () => {
          throw new Error("Stripe is down")
        },
      }),
    ).rejects.toThrow("Stripe is down")
    expect(
      await database.db.stripeEvent.findUnique({ where: { id: "evt_9" } }),
    ).toBeNull()
  })
})
