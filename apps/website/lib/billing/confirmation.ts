import { consentMessage } from "@/lib/billing/consent"
import {
  dateTime,
  line,
  money,
  paymentLabel,
  sellerText,
} from "@/lib/billing/receipt"
import { sendEmail } from "@/lib/email"
import type { Payment, PrismaClient } from "@/lib/generated/prisma/client"
import { translator } from "@/lib/i18n"
import { isLocale } from "@/lib/i18n/locale"
import { legalDocument, legalLocaleOf } from "@/lib/legal"

/** The law asks for the consent and the terms in a form the buyer can keep */
export function orderConfirmation(payment: Payment) {
  const locale = isLocale(payment.locale) ? payment.locale : "en"
  const t = translator(locale)
  const terms = legalDocument(legalLocaleOf(locale), "terms")
  const subject = t("Confirmation of your order")

  return {
    subject,
    text: [
      subject,
      "",
      line(locale, t("Order"), paymentLabel(payment, t)),
      line(
        locale,
        t("Amount"),
        money(payment.amount, payment.currency, locale),
      ),
      line(locale, t("Ordered on"), dateTime(payment.createdAt, locale)),
      line(locale, t("Reference"), payment.reference),
      "",
      ...(payment.consentAt
        ? [
            line(
              locale,
              t("Accepted before the payment, on {date}", {
                date: dateTime(payment.consentAt, locale),
              }),
              "",
            ).trimEnd(),
            t(consentMessage(payment.kind)),
            "",
          ]
        : []),
      sellerText,
      "",
      "---",
      "",
      terms.title,
      terms.body,
    ].join("\n"),
  }
}

/** Sent before the generation starts, once per order */
export async function confirmOrder(
  db: PrismaClient,
  reference: string,
  email = sendEmail,
) {
  const payment = await db.payment.findUnique({
    where: { reference },
    include: { user: { select: { email: true } } },
  })

  if (
    !payment?.user?.email ||
    payment.confirmedAt ||
    payment.kind === "renewal"
  ) {
    return
  }

  if (await email({ to: payment.user.email, ...orderConfirmation(payment) })) {
    await db.payment.update({
      where: { reference },
      data: { confirmedAt: new Date() },
    })
  }
}
