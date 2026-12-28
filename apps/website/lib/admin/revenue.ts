import type Stripe from "stripe"
import { countByDay, dayOf, type Month } from "@/lib/admin/month"
import { PRO_PRICE_CENTS } from "@/lib/billing/quota"

export type Transaction = Pick<
  Stripe.BalanceTransaction,
  "amount" | "fee" | "net" | "created" | "currency" | "reporting_category"
>

/** Moves of money between Stripe and the bank, not an income nor a cost */
const isTransfer = ({ reporting_category }: Transaction) =>
  /payout|topup|transfer|reserve/.test(reporting_category)

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0)

export function summarize(all: Transaction[]) {
  const transactions = all.filter((transaction) => !isTransfer(transaction))
  const charges = transactions.filter(
    ({ reporting_category }) => reporting_category === "charge",
  )
  const gross = sum(charges.map(({ amount }) => amount))
  const net = sum(transactions.map((transaction) => transaction.net))
  const fees = sum(
    transactions.map(({ fee, amount, reporting_category }) =>
      reporting_category === "fee" ? fee - amount : fee,
    ),
  )

  return {
    payments: charges.length,
    gross,
    fees,
    /** Refunds and disputes, as a positive amount */
    returned: gross - fees - net,
    net,
  }
}

const MAX_TRANSACTIONS = 10_000
const options = { timeout: 10_000, maxNetworkRetries: 1 }

/** Only reads: Stripe also knows its fees and the refunds made by hand */
export async function readRevenue(stripe: Stripe, month: Month) {
  const [transactions, subscriptions] = await Promise.all([
    stripe.balanceTransactions
      .list({ limit: 100 }, options)
      .autoPagingToArray({ limit: MAX_TRANSACTIONS }),
    stripe.subscriptions
      .list({ status: "active", limit: 100 }, options)
      .autoPagingToArray({ limit: MAX_TRANSACTIONS }),
  ])
  const inMonth = transactions.filter(
    ({ created }) =>
      created * 1000 >= month.start.getTime() &&
      created * 1000 < month.end.getTime(),
  )
  const renewed = subscriptions.filter(
    (subscription) =>
      !subscription.cancel_at_period_end && !subscription.cancel_at,
  )

  return {
    month: summarize(inMonth),
    total: summarize(transactions),
    truncated: transactions.length === MAX_TRANSACTIONS,
    days: countByDay(
      month.days,
      inMonth
        .filter(({ reporting_category }) => reporting_category === "charge")
        .map(({ created, amount }) => ({
          day: dayOf(new Date(created * 1000)),
          value: amount,
        })),
    ),
    subscribers: subscriptions.length,
    ending: subscriptions.length - renewed.length,
    recurring: renewed.length * PRO_PRICE_CENTS,
  }
}

export type Revenue = Awaited<ReturnType<typeof readRevenue>>
