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
import type { Message, Translate } from "@/lib/i18n/translate"
import { publisher } from "@/lib/legal/company"

const DAY = 86_400_000

/**
 * The law gives 14 days, counted from the day after the order and extended when
 * the last one is not a working day: the margin covers every case.
 */
const WITHDRAWAL_DAYS = 18

export const paymentKinds: Record<string, Message> = {
  bot: "Bot creation",
  modification: "Bot modification",
  subscription: "Pro subscription",
  renewal: "Pro renewal",
}

export type WithdrawnPayment = Payment & { withdrawal: Withdrawal }

export interface WithdrawalDependencies {
  /** Also ends the subscription. Safe to repeat for the same payment. */
  refund: (payment: Payment) => Promise<unknown>
  email?: typeof sendEmail
}

/** A renewal is not a new contract */
export const canWithdraw = (
  payment: Pick<Payment, "kind" | "createdAt" | "refundedAt">,
  now = Date.now(),
) =>
  payment.kind !== "renewal" &&
  !payment.refundedAt &&
  now - payment.createdAt.getTime() < WITHDRAWAL_DAYS * DAY

export const money = (cents: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(
    cents / 100,
  )

const dateTime = (value: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "long",
    timeZone: "Europe/Paris",
  }).format(value)

export const paymentLabel = (payment: Payment, t: Translate) =>
  paymentKinds[payment.kind] ? t(paymentKinds[payment.kind]) : payment.kind

/** Acknowledgement required by the law: the statement, its date and its time */
export function withdrawalReceipt(payment: WithdrawnPayment) {
  const { withdrawal } = payment
  const locale = isLocale(withdrawal.locale) ? withdrawal.locale : "en"
  const t = translator(locale)
  const colon = locale === "fr" ? "\u00a0:" : ":"

  return {
    subject: t("We received your withdrawal"),
    text: [
      t("We received your withdrawal"),
      "",
      t("I withdraw from the contract for the order below."),
      "",
      `${t("Order")}${colon} ${paymentLabel(payment, t)}`,
      `${t("Amount")}${colon} ${money(payment.amount, payment.currency, locale)}`,
      `${t("Ordered on")}${colon} ${dateTime(payment.createdAt, locale)}`,
      `${t("Reference")}${colon} ${payment.reference}`,
      `${t("Full name")}${colon} ${withdrawal.name}`,
      `${t("Email")}${colon} ${withdrawal.email}`,
      `${t("Withdrawal sent on")}${colon} ${dateTime(withdrawal.createdAt, locale)}`,
      "",
      t(
        "The full amount is refunded with the payment method of the order, at the latest 14 days after this date.",
      ),
      "",
      [
        publisher.name,
        `SIRET ${publisher.siret}`,
        publisher.address,
        publisher.email,
      ]
        .filter(Boolean)
        .join("\n"),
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
      await refund(payment)
      await db.payment.update({
        where: { id: payment.id },
        data: { refundedAt: new Date() },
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

    // the statement counts from now, whatever happens to the refund
    await db.$transaction([
      db.withdrawal.createMany({ data: [statement], skipDuplicates: true }),
      // a refunded job cannot be run again
      db.job.updateMany({
        where: { id: payment.jobId ?? "", userId },
        data: { paidAt: null },
      }),
    ])
  }

  return settleWithdrawals(db, { id: paymentId }, dependencies)
}
