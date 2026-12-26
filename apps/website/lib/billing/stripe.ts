import Stripe from "stripe"
import { closeOrphanSubscriptions } from "@/lib/billing/orphans"
import { AppError } from "@/lib/errors"
import { publisher } from "@/lib/legal/company"
import { prisma } from "@/lib/prisma"
import { appUrl } from "@/lib/urls"

let client: Stripe | undefined

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new AppError(503, "Payments are not configured")
  client ??= new Stripe(key)
  return client
}

const INVOICE_FOOTER = `${publisher.name} EI - SIRET ${publisher.siret}\nTVA non applicable, article 293 B du CGI`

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

async function falseIfMissing(call: () => Promise<boolean>) {
  try {
    return await call()
  } catch (error) {
    if (
      error instanceof Stripe.errors.StripeError &&
      error.code === "resource_missing"
    ) {
      return false
    }

    throw error
  }
}

/** False for a customer deleted, or created with the keys of another mode */
const customerExists = (id: string) =>
  falseIfMissing(
    async () => !(await getStripe().customers.retrieve(id)).deleted,
  )

const subscriptionExists = (id: string) =>
  falseIfMissing(async () =>
    Boolean(await getStripe().subscriptions.retrieve(id)),
  )

async function ensureCustomer(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  const previous = user.stripeCustomerId

  if (previous && (await customerExists(previous))) return previous

  const customer = await getStripe().customers.create(
    {
      email: user.email ?? undefined,
      name: user.name ?? undefined,
      metadata: { userId },
      invoice_settings: { footer: INVOICE_FOOTER },
    },
    { idempotencyKey: `customer-${userId}-${previous ?? "new"}` },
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

/** Even partly, or contested at the bank */
export async function isRefunded(sessionId: string) {
  const session = await unavailableOnError(() =>
    getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent.latest_charge"],
    }),
  )
  const intent = session.payment_intent
  const charge = typeof intent === "object" ? intent?.latest_charge : null

  return (
    typeof charge === "object" &&
    charge !== null &&
    (charge.amount_refunded > 0 || charge.disputed)
  )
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
  await ignoreError("resource_missing", () =>
    getStripe().customers.del(customerId),
  )
}

export async function createSubscriptionCheckout(
  userId: string,
  locale: string,
) {
  const metadata = { userId, locale, consentAt: new Date().toISOString() }
  const price = priceId("pro")
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: await ensureCustomer(userId),
    line_items: [{ price, quantity: 1 }],
    metadata,
    subscription_data: { metadata },
    success_url: appUrl("/app/billing?checkout=success"),
    cancel_url: appUrl("/app/billing"),
  })

  if (!session.url) throw new AppError(502, "Stripe did not return a URL")

  return session.url
}

const idOf = (value: string | { id: string } | null | undefined) =>
  typeof value === "string" ? value : value?.id

async function ignoreError(code: string, call: () => Promise<unknown>) {
  try {
    await call()
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeError) || error.code !== code) {
      throw error
    }
  }
}

/** Refund a payment, and end the subscription it started */
export async function refundPayment(
  payment: { id: string; reference: string },
  amount: number,
) {
  const stripe = getStripe()
  let paymentIntent: string | undefined

  if (payment.reference.startsWith("cs_")) {
    const session = await stripe.checkout.sessions.retrieve(payment.reference)
    paymentIntent = idOf(session.payment_intent)
  } else {
    const invoice = await stripe.invoices.retrieve(payment.reference)
    const subscription = idOf(
      invoice.parent?.subscription_details?.subscription,
    )
    if (subscription) {
      await ignoreError("resource_missing", () =>
        stripe.subscriptions.cancel(subscription),
      )
    }
    const { data } = await stripe.invoicePayments.list({
      invoice: payment.reference,
      status: "paid",
    })
    paymentIntent = idOf(data[0]?.payment.payment_intent)
  }

  if (amount === 0) return
  if (!paymentIntent) throw new Error("No payment to refund")

  await ignoreError("charge_already_refunded", () =>
    stripe.refunds.create(
      {
        payment_intent: paymentIntent,
        amount,
        reason: "requested_by_customer",
      },
      { idempotencyKey: `withdrawal-${payment.id}` },
    ),
  )
}

export async function createPortalSession(userId: string) {
  if (await closeOrphanSubscriptions(prisma, userId, subscriptionExists)) {
    return appUrl("/app/billing")
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: await ensureCustomer(userId),
    return_url: appUrl("/app/billing"),
  })

  return session.url
}
