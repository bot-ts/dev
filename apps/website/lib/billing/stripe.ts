import Stripe from "stripe"
import { AppError } from "@/lib/errors"
import { prisma } from "@/lib/prisma"
import { appUrl } from "@/lib/urls"

let client: Stripe | undefined

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new AppError(503, "Payments are not configured")
  client ??= new Stripe(key)
  return client
}

async function unavailableOnError<T>(call: () => Promise<T>) {
  try {
    return await call()
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeError)) throw error

    console.error(`Stripe: ${error.type}`)
    throw new AppError(502, "Payments are unavailable, try again later")
  }
}

const PRICES = {
  bot: "STRIPE_PRICE_BOT",
  modification: "STRIPE_PRICE_MODIFICATION",
  pro: "STRIPE_PRICE_PRO",
} as const

function priceId(kind: keyof typeof PRICES) {
  const id = process.env[PRICES[kind]]
  if (!id) throw new AppError(503, "Payments are not configured")
  return id
}

async function ensureCustomer(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })

  if (user.stripeCustomerId) return user.stripeCustomerId

  const customer = await getStripe().customers.create(
    {
      email: user.email ?? undefined,
      name: user.name ?? undefined,
      metadata: { userId },
    },
    { idempotencyKey: `customer-${userId}` },
  )

  await prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId: customer.id },
  })

  return customer.id
}

export async function createJobCheckout(job: {
  id: string
  userId: string
  type: "create" | "modify"
}) {
  const kind = job.type === "create" ? "bot" : "modification"
  const price = priceId(kind)
  const stripe = getStripe()
  const metadata = { jobId: job.id, userId: job.userId }

  const session = await unavailableOnError(async () =>
    stripe.checkout.sessions.create({
      mode: "payment",
      customer: await ensureCustomer(job.userId),
      line_items: [{ price, quantity: 1 }],
      metadata,
      payment_intent_data: { metadata },
      success_url: appUrl(`/app/jobs/${job.id}?checkout=success`),
      cancel_url: appUrl(`/app/jobs/${job.id}?checkout=cancelled`),
    }),
  )

  if (!session.url) throw new AppError(502, "Stripe did not return a URL")

  return { sessionId: session.id, url: session.url }
}

export async function expireCheckout(sessionId: string) {
  try {
    await getStripe().checkout.sessions.expire(sessionId)
  } catch {
    // already completed, expired, or payments not configured
  }
}

/** Also stops the subscriptions at once, the past payments stay in Stripe */
export async function deleteCustomer(customerId: string) {
  try {
    await getStripe().customers.del(customerId)
  } catch (error) {
    const isGone =
      error instanceof Stripe.errors.StripeError &&
      error.code === "resource_missing"
    if (!isGone) throw error
  }
}

export async function createSubscriptionCheckout(userId: string) {
  const price = priceId("pro")
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: await ensureCustomer(userId),
    line_items: [{ price, quantity: 1 }],
    metadata: { userId },
    subscription_data: { metadata: { userId } },
    success_url: appUrl("/app/billing?checkout=success"),
    cancel_url: appUrl("/app/billing"),
  })

  if (!session.url) throw new AppError(502, "Stripe did not return a URL")

  return session.url
}

export async function createPortalSession(userId: string) {
  const session = await getStripe().billingPortal.sessions.create({
    customer: await ensureCustomer(userId),
    return_url: appUrl("/app/billing"),
  })

  return session.url
}
