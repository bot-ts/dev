import { Prisma, type PrismaClient } from "@/lib/generated/prisma/client"

interface Dependencies {
  expireCheckout: (sessionId: string) => Promise<unknown>
}

async function expireCheckouts(
  db: PrismaClient,
  where: Prisma.JobWhereInput,
  { expireCheckout }: Dependencies,
) {
  const unpaid = await db.job.findMany({
    where: { ...where, status: "awaiting_payment" },
    select: { stripeSessionId: true },
  })

  for (const { stripeSessionId } of unpaid) {
    if (stripeSessionId) await expireCheckout(stripeSessionId)
  }
}

/** The jobs are kept without their content: they count in the quota */
export async function deleteBot(
  db: PrismaClient,
  botId: string,
  dependencies: Dependencies,
) {
  await expireCheckouts(db, { botId }, dependencies)
  await db.$transaction([
    db.job.updateMany({
      where: { botId, status: "awaiting_payment" },
      data: { status: "failed", error: "The bot has been deleted" },
    }),
    db.job.updateMany({
      where: { botId },
      data: {
        prompt: "",
        options: Prisma.DbNull,
        result: Prisma.DbNull,
        progress: Prisma.DbNull,
        checkoutUrl: null,
      },
    }),
    db.bot.delete({ where: { id: botId } }),
  ])
}

/**
 * Only the payments are kept, without their link to the user, for the accounts.
 * Stripe goes first: a failure must not leave a subscription without its user.
 */
export async function deleteAccount(
  db: PrismaClient,
  userId: string,
  dependencies: Dependencies & {
    deleteCustomer: (customerId: string) => Promise<unknown>
    /** False when a refund is still due: it needs the account */
    settleRefunds: (userId: string) => Promise<boolean>
  },
) {
  const { stripeCustomerId } = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { stripeCustomerId: true },
  })

  if (!(await dependencies.settleRefunds(userId))) {
    throw new Error("A refund is still due")
  }

  await expireCheckouts(db, { userId }, dependencies)
  if (stripeCustomerId) await dependencies.deleteCustomer(stripeCustomerId)
  await db.user.delete({ where: { id: userId } })
}
