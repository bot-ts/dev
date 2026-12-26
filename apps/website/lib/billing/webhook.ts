import type Stripe from "stripe"
import type { Prisma, PrismaClient } from "@/lib/generated/prisma/client"

export interface WebhookDependencies {
  retrieveSubscription: (id: string) => Promise<Stripe.Subscription>
}

const idOf = (value: string | { id: string } | null | undefined) =>
  typeof value === "string" ? value : value?.id

async function syncSubscription(
  tx: Prisma.TransactionClient,
  subscription: Stripe.Subscription,
  eventDate: Date,
) {
  const customer = idOf(subscription.customer)
  const item = subscription.items.data[0]

  if (!item) return

  const user =
    (customer
      ? await tx.user.findUnique({ where: { stripeCustomerId: customer } })
      : null) ??
    (subscription.metadata.userId
      ? await tx.user.findUnique({
          where: { id: subscription.metadata.userId },
        })
      : null)

  if (!user) return

  const existing = await tx.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  })

  // events are not delivered in order
  if (existing && existing.lastEventAt > eventDate) return

  const data = {
    userId: user.id,
    status: subscription.status,
    currentPeriodStart: new Date(item.current_period_start * 1000),
    currentPeriodEnd: new Date(item.current_period_end * 1000),
    // the customer portal schedules the end with `cancel_at` only
    cancelAtPeriodEnd: Boolean(
      subscription.cancel_at_period_end || subscription.cancel_at,
    ),
    lastEventAt: eventDate,
  }

  await tx.subscription.upsert({
    where: { stripeSubscriptionId: subscription.id },
    create: { stripeSubscriptionId: subscription.id, ...data },
    update: data,
  })
}

async function recordPayment(
  tx: Prisma.TransactionClient,
  payment: Prisma.PaymentUncheckedCreateInput,
) {
  await tx.payment.upsert({
    where: { reference: payment.reference },
    create: payment,
    update: {},
  })
}

async function completeCheckout(
  tx: Prisma.TransactionClient,
  session: Stripe.Checkout.Session,
) {
  const jobId = session.metadata?.jobId

  if (session.mode !== "payment" || !jobId) return undefined
  if (session.payment_status === "unpaid") return undefined

  const job = await tx.job.findUnique({ where: { id: jobId } })

  if (!job) return undefined

  await recordPayment(tx, {
    userId: job.userId,
    jobId,
    kind: job.type === "create" ? "bot" : "modification",
    amount: session.amount_total ?? 0,
    currency: session.currency ?? "eur",
    reference: session.id,
    consentAt: job.consentAt,
    locale: job.locale,
  })

  const { count } = await tx.job.updateMany({
    where: { id: jobId, status: "awaiting_payment" },
    data: { status: "queued", paidAt: new Date(), checkoutUrl: null },
  })

  return count ? jobId : undefined
}

async function applyEvent(
  tx: Prisma.TransactionClient,
  event: Stripe.Event,
  retrieved: Stripe.Subscription | undefined,
) {
  const eventDate = new Date(event.created * 1000)

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      return completeCheckout(tx, event.data.object)
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed":
      await tx.job.updateMany({
        where: {
          stripeSessionId: event.data.object.id,
          status: "awaiting_payment",
        },
        data: {
          status: "failed",
          error: "The payment was not completed",
          checkoutUrl: null,
        },
      })
      return undefined
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(tx, event.data.object, eventDate)
      return undefined
    case "invoice.paid": {
      const invoice = event.data.object
      const customer = idOf(invoice.customer)

      if (!retrieved || !customer) return undefined

      await syncSubscription(tx, retrieved, eventDate)

      const user = await tx.user.findUnique({
        where: { stripeCustomerId: customer },
      })

      if (user && invoice.amount_paid > 0) {
        const { consentAt, locale } = retrieved.metadata

        await recordPayment(tx, {
          userId: user.id,
          consentAt: consentAt ? new Date(consentAt) : null,
          locale: locale ?? null,
          kind:
            invoice.billing_reason === "subscription_cycle"
              ? "renewal"
              : "subscription",
          amount: invoice.amount_paid,
          currency: invoice.currency,
          reference: invoice.id ?? event.id,
        })
      }

      return undefined
    }
    default:
      return undefined
  }
}

/**
 * Apply a verified Stripe event exactly once. The event id is inserted in the
 * same transaction as its effects, so a failure lets Stripe retry it.
 */
export async function handleStripeEvent(
  db: PrismaClient,
  event: Stripe.Event,
  dependencies: WebhookDependencies,
) {
  if (await db.stripeEvent.findUnique({ where: { id: event.id } })) {
    return { duplicate: true, runJobId: undefined }
  }

  const subscriptionId =
    event.type === "invoice.paid"
      ? idOf(event.data.object.parent?.subscription_details?.subscription)
      : undefined
  const retrieved = subscriptionId
    ? await dependencies.retrieveSubscription(subscriptionId)
    : undefined

  try {
    const runJobId = await db.$transaction(async (tx) => {
      await tx.stripeEvent.create({
        data: { id: event.id, type: event.type },
      })

      return applyEvent(tx, event, retrieved)
    })

    return { duplicate: false, runJobId }
  } catch (error) {
    // the same event delivered concurrently
    if (await db.stripeEvent.findUnique({ where: { id: event.id } })) {
      return { duplicate: true, runJobId: undefined }
    }

    throw error
  }
}
