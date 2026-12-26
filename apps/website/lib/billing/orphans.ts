import type { PrismaClient } from "@/lib/generated/prisma/client"
import { findActiveSubscription } from "./quota"

/**
 * Closes the active subscriptions which Stripe does not know, such as those
 * made with the test keys: no webhook and no portal can ever end them.
 */
export async function closeOrphanSubscriptions(
  db: PrismaClient,
  userId: string,
  exists: (stripeSubscriptionId: string) => Promise<boolean>,
) {
  let closed = 0
  let active = await findActiveSubscription(db, userId)

  while (active && !(await exists(active.stripeSubscriptionId))) {
    await db.subscription.update({
      where: { id: active.id },
      data: { status: "canceled" },
    })
    closed++
    active = await findActiveSubscription(db, userId)
  }

  return closed
}
