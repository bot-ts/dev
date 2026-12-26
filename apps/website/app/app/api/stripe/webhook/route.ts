import { after, NextResponse } from "next/server"
import type Stripe from "stripe"
import { route } from "@/lib/api"
import { confirmOrder } from "@/lib/billing/confirmation"
import { getStripe } from "@/lib/billing/stripe"
import { handleStripeEvent } from "@/lib/billing/webhook"
import { AppError } from "@/lib/errors"
import { triggerJob } from "@/lib/jobs/trigger"
import { prisma } from "@/lib/prisma"

export const POST = route(async (request) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get("stripe-signature")

  if (!secret) throw new AppError(503, "Payments are not configured")
  if (!signature) throw new AppError(400, "Missing signature")

  const stripe = getStripe()
  const payload = await request.text()
  let event: Stripe.Event

  try {
    event = await stripe.webhooks.constructEventAsync(
      payload,
      signature,
      secret,
    )
  } catch {
    throw new AppError(400, "Invalid signature")
  }

  const { runJobId } = await handleStripeEvent(prisma, event, {
    retrieveSubscription: (id) => stripe.subscriptions.retrieve(id),
  })

  const { object } = event.data
  const reference = "id" in object ? object.id : undefined

  after(async () => {
    if (reference) await confirmOrder(prisma, reference)
    if (runJobId) await triggerJob(runJobId)
  })

  return NextResponse.json({ received: true })
})
