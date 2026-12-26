import { afterAll, beforeAll, expect, mock, test } from "bun:test"
import { confirmOrder } from "@/lib/billing/confirmation"
import {
  canWithdraw,
  refundAmount,
  settleWithdrawals,
  withdraw,
} from "@/lib/billing/withdrawal"
import { createTestDatabase, createUser } from "./db"

let database: Awaited<ReturnType<typeof createTestDatabase>>

beforeAll(async () => {
  database = await createTestDatabase()
})

afterAll(() => database.close())

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000)

test("the period covers the 14 days, not the renewals", () => {
  const order = { kind: "bot", refundedAt: null, consentAt: null }
  expect(canWithdraw({ ...order, createdAt: daysAgo(15) })).toBe(true)
  expect(canWithdraw({ ...order, createdAt: daysAgo(19) })).toBe(false)
  expect(
    canWithdraw({ ...order, kind: "renewal", createdAt: daysAgo(1) }),
  ).toBe(false)
})

test("the consent removes the right for the code, not for Pro", () => {
  const order = {
    refundedAt: null,
    consentAt: daysAgo(10),
    createdAt: daysAgo(10),
  }
  expect(canWithdraw({ ...order, kind: "bot" })).toBe(false)
  expect(canWithdraw({ ...order, kind: "modification" })).toBe(false)
  expect(canWithdraw({ ...order, kind: "subscription" })).toBe(true)
})

test("only the remaining quota of Pro is refunded", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  const createdAt = daysAgo(5)
  const pro = {
    userId,
    kind: "subscription",
    amount: 500,
    createdAt,
    consentAt: createdAt,
  }
  const jobs = (count: number, data: object = {}) =>
    db.job.createMany({
      data: Array.from({ length: count }, () => ({
        userId,
        type: "modify" as const,
        status: "done" as const,
        billing: "subscription" as const,
        prompt: "",
        createdAt: daysAgo(1),
        ...data,
      })),
    })
  await db.subscription.create({
    data: {
      userId,
      stripeSubscriptionId: `sub_${userId}`,
      status: "active",
      currentPeriodStart: new Date(createdAt.getTime() - 60_000),
      currentPeriodEnd: daysAgo(-25),
      lastEventAt: createdAt,
    },
  })
  await jobs(1, { status: "failed" })
  await jobs(1, { billing: "payment" })
  await jobs(1, { createdAt: daysAgo(6) })
  expect(await refundAmount(db, pro)).toBe(500)

  await jobs(1, {
    type: "create",
    createdAt: new Date(createdAt.getTime() - 30_000),
  })
  expect(await refundAmount(db, pro)).toBe(400)
  await jobs(3)
  expect(await refundAmount(db, pro)).toBe(100)
  expect(await refundAmount(db, { ...pro, consentAt: null })).toBe(500)

  await jobs(20)
  expect(await refundAmount(db, pro)).toBe(0)
})

test("the confirmation repeats the consent and the terms, once", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  await db.user.update({
    where: { id: userId },
    data: { email: "ada@example.com" },
  })
  await db.payment.create({
    data: {
      userId,
      kind: "bot",
      amount: 100,
      currency: "eur",
      reference: "cs_confirmed",
      consentAt: new Date(),
      locale: "fr",
    },
  })
  const email = mock(async (_: { to: string; text: string }) => true)

  await confirmOrder(db, "cs_confirmed", email)
  await confirmOrder(db, "cs_confirmed", email)
  await confirmOrder(db, "cs_unknown", email)

  expect(email).toHaveBeenCalledTimes(1)
  const { to, text } = email.mock.calls[0][0]
  expect(to).toBe("ada@example.com")
  expect(text).toContain("j’accepte de perdre mon droit de rétractation")
  expect(text).toContain("Conditions générales de vente")
})

test("the statement survives a failed refund, which is made once", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  const job = await db.job.create({
    data: {
      userId,
      type: "create",
      status: "failed",
      billing: "payment",
      prompt: "A bot",
      paidAt: new Date(),
    },
  })
  const payment = await db.payment.create({
    data: {
      userId,
      jobId: job.id,
      kind: "bot",
      amount: 100,
      currency: "eur",
      reference: "cs_1",
    },
  })
  const statement = {
    userId,
    paymentId: payment.id,
    name: "Ada Lovelace",
    email: "ada@example.com",
    locale: "fr",
  }
  const email = mock(async (_: { to: string; text: string }) => true)
  const down = async () => {
    throw new Error("Stripe is down")
  }

  expect(await withdraw(db, statement, { refund: down, email })).toBe(false)
  expect(email.mock.calls[0][0]).toMatchObject({ to: "ada@example.com" })
  expect(email.mock.calls[0][0].text).toContain("Ada Lovelace")
  expect(email.mock.calls[0][0].text).toContain("Je me rétracte")
  expect(
    (await db.job.findUniqueOrThrow({ where: { id: job.id } })).paidAt,
  ).toBeNull()

  const refund = mock(async () => {})
  expect(await settleWithdrawals(db, { userId }, { refund, email })).toBe(true)
  await withdraw(db, { ...statement, name: "Eve" }, { refund, email })

  expect(refund).toHaveBeenCalledTimes(1)
  expect(email).toHaveBeenCalledTimes(1)
  expect(
    await db.withdrawal.findUnique({ where: { paymentId: payment.id } }),
  ).toMatchObject({ name: "Ada Lovelace" })
})

test("the order of someone else or an old one is refused", async () => {
  const { db } = database
  const owner = await createUser(db)
  const other = await createUser(db)
  const payment = await db.payment.create({
    data: {
      userId: owner.id,
      kind: "bot",
      amount: 100,
      currency: "eur",
      reference: "cs_2",
      createdAt: daysAgo(30),
    },
  })
  const attempt = (userId: string) =>
    withdraw(
      db,
      {
        userId,
        paymentId: payment.id,
        name: "Ada",
        email: "ada@example.com",
        locale: "en",
      },
      { refund: async () => {}, email: async () => true },
    )

  await expect(attempt(other.id)).rejects.toThrow("Order not found")
  await expect(attempt(owner.id)).rejects.toThrow("no longer")
})
