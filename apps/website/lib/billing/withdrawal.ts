import { UNIT_PRICE_CENTS } from "@/lib/billing/quota"
import {
  dateTime,
  line,
  money,
  paymentLabel,
  sellerText,
} from "@/lib/billing/receipt"
import { sendEmail } from "@/lib/email"
import { AppError } from "@/lib/errors"
import type {
  Payment,
  Prisma,
  PrismaClient,
  Withdrawal,
} from "@/lib/generated/prisma/client"
import { translator } from "@/lib/i18n"
import { isLocale } from "@/lib/i18n/locale"

const DAY = 86_400_000

/**
 * The law gives 14 days, counted from the day after the order and extended when
 * the last one is not a working day: the margin covers every case.
 */
const WITHDRAWAL_DAYS = 18

export type WithdrawnPayment = Payment & { withdrawal: Withdrawal }

export interface WithdrawalDependencies {
  /** Also ends the subscription. Safe to repeat for the same payment. */
  refund: (payment: Payment, amount: number) => Promise<unknown>
  email?: typeof sendEmail
}

/** Not for a renewal, nor for code delivered with the agreement of the buyer */
export const canWithdraw = (
  payment: Pick<Payment, "kind" | "createdAt" | "refundedAt" | "consentAt">,
  now = Date.now(),
) =>
  payment.kind !== "renewal" &&
  (payment.kind === "subscription" || !payment.consentAt) &&
  !payment.refundedAt &&
  now - payment.createdAt.getTime() < WITHDRAWAL_DAYS * DAY

/**
 * The quota already used is due at the price without subscription: subscribing
 * then withdrawing must not be a cheaper way to get a bot.
 */
export async function refundAmount(
  db: PrismaClient,
  payment: Pick<
    Payment,
    "kind" | "amount" | "consentAt" | "createdAt" | "userId"
  >,
) {
  const { userId } = payment

  if (payment.kind !== "subscription" || !payment.consentAt || !userId) {
    return payment.amount
  }

  // the period starts before its payment is recorded
  const subscription = await db.subscription.findFirst({
    where: { userId, currentPeriodStart: { lte: payment.createdAt } },
    orderBy: { currentPeriodStart: "desc" },
  })
  const used = await db.job.count({
    where: {
      userId,
      billing: "subscription",
      status: { not: "failed" },
      createdAt: { gte: subscription?.currentPeriodStart ?? payment.createdAt },
    },
  })

  return Math.max(payment.amount - used * UNIT_PRICE_CENTS, 0)
}

/** Acknowledgement required by the law: the statement, its date and its time */
export function withdrawalReceipt(payment: WithdrawnPayment) {
  const { withdrawal } = payment
  const locale = isLocale(withdrawal.locale) ? withdrawal.locale : "en"
  const t = translator(locale)
  const amount = (cents: number) => money(cents, payment.currency, locale)

  return {
    subject: t("We received your withdrawal"),
    copy: true,
    text: [
      t("We received your withdrawal"),
      "",
      t("I withdraw from the contract for the order below."),
      "",
      line(locale, t("Order"), paymentLabel(payment, t)),
      line(locale, t("Amount"), amount(payment.amount)),
      line(locale, t("Ordered on"), dateTime(payment.createdAt, locale)),
      line(locale, t("Reference"), payment.reference),
      line(locale, t("Full name"), withdrawal.name),
      line(locale, t("Email"), withdrawal.email),
      line(
        locale,
        t("Withdrawal sent on"),
        dateTime(withdrawal.createdAt, locale),
      ),
      "",
      t(
        "{amount} is refunded with the payment method of the order, at the latest 14 days after this date.",
        { amount: amount(withdrawal.amount) },
      ),
      "",
      sellerText,
      "",
    ].join("\n"),
  }
}

/** Refund and acknowledge what is not yet, for instance after an error of Stripe */
export async function settleWithdrawals(
  db: PrismaClient,
  where: Prisma.PaymentWhereInput,
  { refund, email = sendEmail }: WithdrawalDependencies,
) {
  const payments = await db.payment.findMany({
    where: {
      ...where,
      withdrawal: { isNot: null },
      OR: [{ refundedAt: null }, { withdrawal: { emailedAt: null } }],
    },
    include: { withdrawal: true },
  })
  let isRefunded = true

  for (const payment of payments) {
    const { withdrawal } = payment
    if (!withdrawal) continue

    if (!withdrawal.emailedAt) {
      const receipt = withdrawalReceipt({ ...payment, withdrawal })

      if (await email({ to: withdrawal.email, ...receipt })) {
        await db.withdrawal.update({
          where: { id: withdrawal.id },
          data: { emailedAt: new Date() },
        })
      }
    }

    if (payment.refundedAt) continue

    try {
      const refundedAmount = withdrawal.amount
      await refund(payment, refundedAmount)
      await db.payment.update({
        where: { id: payment.id },
        data: { refundedAt: new Date(), refundedAmount },
      })
    } catch (error) {
      isRefunded = false
      console.error(
        `Refund to do for the payment ${payment.id}: ${error instanceof Error ? error.name : "unknown"}`,
      )
    }
  }

  return isRefunded
}

export async function withdraw(
  db: PrismaClient,
  statement: {
    userId: string
    paymentId: string
    name: string
    email: string
    locale: string
  },
  dependencies: WithdrawalDependencies,
) {
  const { userId, paymentId } = statement
  const payment = await db.payment.findFirst({
    where: { id: paymentId, userId },
    include: { withdrawal: true },
  })

  if (!payment) throw new AppError(404, "Order not found")

  if (!payment.withdrawal) {
    if (!canWithdraw(payment)) {
      throw new AppError(409, "This order can no longer be withdrawn")
    }

    const amount = await refundAmount(db, payment)

    // the statement counts from now, whatever happens to the refund
    await db.$transaction([
      db.withdrawal.createMany({
        data: [{ ...statement, amount }],
        skipDuplicates: true,
      }),
      // a refunded job cannot be run again
      db.job.updateMany({
        where: { id: payment.jobId ?? "", userId },
        data: { paidAt: null },
      }),
    ])
  }

  return settleWithdrawals(db, { id: paymentId }, dependencies)
}
