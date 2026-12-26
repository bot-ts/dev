import type { Prisma, PrismaClient } from "@/lib/generated/prisma/client"

export const UNIT_PRICE_CENTS = 100
export const PRO_PRICE_CENTS = 500
export const PRO_INCLUDED_CREATIONS = 10
export const PRO_INCLUDED_MODIFICATIONS = 10
/** Failures of a period given back to the quota, whatever their type */
export const PRO_FREE_FAILURES = 10

const ACTIVE_STATUSES = ["active", "trialing"]

export type JobType = "create" | "modify"
export type Plan = "free" | "pro"

export interface SubscriptionPeriod {
  status: string
  currentPeriodStart: Date
  currentPeriodEnd: Date
}

export interface Quota {
  plan: Plan
  creations: { used: number; included: number }
  modifications: { used: number; included: number }
}

/** The period is half open: the renewal instant belongs to the next period */
export function isActivePeriod(
  subscription: SubscriptionPeriod,
  now: Date = new Date(),
) {
  return (
    ACTIVE_STATUSES.includes(subscription.status) &&
    subscription.currentPeriodStart <= now &&
    now < subscription.currentPeriodEnd
  )
}

export function buildQuota(
  subscription: SubscriptionPeriod | null,
  used: { creations: number; modifications: number },
): Quota {
  return {
    plan: subscription ? "pro" : "free",
    creations: {
      used: used.creations,
      included: subscription ? PRO_INCLUDED_CREATIONS : 0,
    },
    modifications: {
      used: used.modifications,
      included: subscription ? PRO_INCLUDED_MODIFICATIONS : 0,
    },
  }
}

export function isCovered(quota: Quota, type: JobType) {
  const { used, included } =
    type === "create" ? quota.creations : quota.modifications

  return used < included
}

type Db = PrismaClient | Prisma.TransactionClient

export async function findActiveSubscription(
  db: Db,
  userId: string,
  now: Date = new Date(),
) {
  return db.subscription.findFirst({
    where: {
      userId,
      status: { in: ACTIVE_STATUSES },
      currentPeriodStart: { lte: now },
      currentPeriodEnd: { gt: now },
    },
    orderBy: { currentPeriodEnd: "desc" },
  })
}

/**
 * Usage of the current billing period. Only jobs covered by the subscription
 * count. Failed ones give their slot back, up to a limit: they are not free.
 */
export async function getQuota(
  db: Db,
  userId: string,
  botId?: string | null,
  now: Date = new Date(),
): Promise<Quota> {
  const subscription = await findActiveSubscription(db, userId, now)

  if (!subscription) {
    return buildQuota(null, { creations: 0, modifications: 0 })
  }

  const where = {
    userId,
    billing: "subscription" as const,
    status: { not: "failed" as const },
    createdAt: {
      gte: subscription.currentPeriodStart,
      lt: subscription.currentPeriodEnd,
    },
  }

  const creations = await db.job.count({
    where: { ...where, type: "create" },
  })
  const modifications = botId
    ? await db.job.count({ where: { ...where, type: "modify", botId } })
    : 0

  const failures = await db.job.count({ where: { ...where, status: "failed" } })
  const extra = Math.max(failures - PRO_FREE_FAILURES, 0)

  return buildQuota(subscription, {
    creations: creations + extra,
    modifications: modifications + (botId ? extra : 0),
  })
}
