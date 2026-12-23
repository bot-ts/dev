/**
 * Create the products and prices of bot.ts on Stripe, or reuse them, and print
 * the environment variables. Usage: STRIPE_SECRET_KEY=sk_... bun scripts/stripe-setup.ts
 */
import Stripe from "stripe"
import { PRO_PRICE_CENTS, UNIT_PRICE_CENTS } from "../lib/billing/quota"

const key = process.env.STRIPE_SECRET_KEY

if (!key) {
  console.error("STRIPE_SECRET_KEY is required")
  process.exit(1)
}

const stripe = new Stripe(key)

const catalog = [
  {
    env: "STRIPE_PRICE_BOT",
    lookupKey: "botts_bot",
    name: "bot.ts - Bot creation",
    amount: UNIT_PRICE_CENTS,
    recurring: false,
  },
  {
    env: "STRIPE_PRICE_MODIFICATION",
    lookupKey: "botts_modification",
    name: "bot.ts - Bot modification",
    amount: UNIT_PRICE_CENTS,
    recurring: false,
  },
  {
    env: "STRIPE_PRICE_PRO",
    lookupKey: "botts_pro_monthly",
    name: "bot.ts Pro",
    amount: PRO_PRICE_CENTS,
    recurring: true,
  },
]

/** The lookup key is also the product id, so that a second run finds it */
async function ensureProduct(id: string, name: string) {
  try {
    return await stripe.products.retrieve(id)
  } catch (error) {
    if (
      error instanceof Stripe.errors.StripeInvalidRequestError &&
      error.code === "resource_missing"
    ) {
      return stripe.products.create({ id, name })
    }

    throw error
  }
}

for (const item of catalog) {
  const { data } = await stripe.prices.list({
    lookup_keys: [item.lookupKey],
    active: true,
    limit: 1,
  })
  let price = data[0]

  if (
    price &&
    (price.unit_amount !== item.amount || price.currency !== "eur")
  ) {
    console.error(`${item.lookupKey} has another amount, archive it first`)
    process.exit(1)
  }

  if (!price) {
    const product = await ensureProduct(item.lookupKey, item.name)

    price = await stripe.prices.create({
      product: product.id,
      lookup_key: item.lookupKey,
      currency: "eur",
      unit_amount: item.amount,
      recurring: item.recurring ? { interval: "month" } : undefined,
    })
  }

  console.log(`${item.env}=${price.id}`)
}
