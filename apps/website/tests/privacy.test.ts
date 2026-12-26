import { afterAll, beforeAll, expect, mock, test } from "bun:test"
import { deleteAccount, deleteBot } from "@/lib/deletion"
import { decrypt, encrypt } from "@/lib/encryption"
import {
  findGitHubToken,
  forgetGitHubTokens,
  GITHUB_IDENTITY_SCOPE,
  saveGitHubAccess,
} from "@/lib/github-access"
import { createTestDatabase, createUser, subscribe } from "./db"

let database: Awaited<ReturnType<typeof createTestDatabase>>
const secret = process.env.AUTH_SECRET

beforeAll(async () => {
  process.env.AUTH_SECRET = "test-secret"
  database = await createTestDatabase()
})

afterAll(async () => {
  process.env.AUTH_SECRET = secret
  await database.close()
})

const createBot = (userId: string) =>
  database.db.bot.create({
    data: {
      userId,
      name: "poll-bot",
      files: { create: [{ path: "src/a.ts", content: "a" }] },
    },
  })

test("an encrypted value needs the same secret", () => {
  const value = encrypt("gho_token", "one")
  expect(value).not.toContain("gho_token")
  expect(encrypt("gho_token", "one")).not.toBe(value)
  expect(decrypt(value, "one")).toBe("gho_token")
  expect(decrypt(value, "two")).toBeNull()
  expect(decrypt(`${value.slice(0, -4)}AAAA`, "one")).toBeNull()
  expect(decrypt("gho_token", "one")).toBeNull()
})

test("only the token allowed to push is saved, encrypted", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  const account = { provider: "github", providerAccountId: "42" }
  await db.account.create({ data: { ...account, userId, type: "oauth" } })

  await saveGitHubAccess(db, {
    ...account,
    access_token: "identity",
    scope: GITHUB_IDENTITY_SCOPE.replace(" ", ","),
  })
  expect(await findGitHubToken(db, userId)).toBeNull()

  await saveGitHubAccess(db, {
    ...account,
    access_token: "push",
    scope: "read:user,repo,user:email",
  })
  await saveGitHubAccess(db, {
    ...account,
    access_token: "identity",
    scope: "read:user",
  })
  expect(await findGitHubToken(db, userId)).toBe("push")
  expect(
    (await db.account.findFirstOrThrow({ where: { userId } })).access_token,
  ).not.toContain("push")

  await forgetGitHubTokens(db, userId)
  expect(await findGitHubToken(db, userId)).toBeNull()
})

test("a deleted bot leaves no content, but still counts", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  const bot = await createBot(userId)
  const job = { userId, botId: bot.id, prompt: "secret idea" }
  await db.job.createMany({
    data: [
      {
        ...job,
        type: "modify",
        status: "done",
        billing: "subscription",
        result: { files: [{ path: "src/a.ts", content: "a" }] },
      },
      {
        ...job,
        type: "modify",
        status: "awaiting_payment",
        billing: "payment",
        stripeSessionId: "cs_bot",
      },
    ],
  })
  const expireCheckout = mock(async () => {})

  await deleteBot(db, bot.id, { expireCheckout })

  expect(expireCheckout).toHaveBeenCalledWith("cs_bot")
  expect(await db.botFile.count({ where: { botId: bot.id } })).toBe(0)
  const jobs = await db.job.findMany({ where: { userId } })
  expect(jobs.map(({ status }) => status).sort()).toEqual(["done", "failed"])
  for (const { prompt, result, botId } of jobs) {
    expect({ prompt, result, botId }).toEqual({
      prompt: "",
      result: null,
      botId: null,
    })
  }
})

test("a deleted account only leaves its anonymous payments", async () => {
  const { db } = database
  const { id: userId } = await createUser(db)
  await db.user.update({
    where: { id: userId },
    data: { stripeCustomerId: "cus_deleted" },
  })
  await createBot(userId)
  await subscribe(db, userId)
  await db.payment.create({
    data: {
      userId,
      kind: "subscription",
      amount: 500,
      currency: "eur",
      reference: "in_deleted",
    },
  })
  const expireCheckout = async () => {}
  const settleRefunds = async () => true

  await expect(
    deleteAccount(db, userId, {
      expireCheckout,
      settleRefunds,
      deleteCustomer: async () => {
        throw new Error("Stripe is down")
      },
    }),
  ).rejects.toThrow("Stripe is down")
  expect(await db.bot.count({ where: { userId } })).toBe(1)

  const deleteCustomer = mock(async () => {})
  await expect(
    deleteAccount(db, userId, {
      expireCheckout,
      deleteCustomer,
      settleRefunds: async () => false,
    }),
  ).rejects.toThrow("A refund is still due")
  expect(deleteCustomer).not.toHaveBeenCalled()

  await deleteAccount(db, userId, {
    expireCheckout,
    deleteCustomer,
    settleRefunds,
  })

  expect(deleteCustomer).toHaveBeenCalledWith("cus_deleted")
  expect(await db.user.findUnique({ where: { id: userId } })).toBeNull()
  expect(await db.bot.count({ where: { userId } })).toBe(0)
  expect(await db.subscription.count({ where: { userId } })).toBe(0)
  expect(
    await db.payment.findUniqueOrThrow({ where: { reference: "in_deleted" } }),
  ).toMatchObject({ userId: null, amount: 500 })
})
