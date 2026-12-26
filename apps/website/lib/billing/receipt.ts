import type { Payment } from "@/lib/generated/prisma/client"
import type { Message, Translate } from "@/lib/i18n/translate"
import { publisher } from "@/lib/legal/company"

const kinds: Record<string, Message> = {
  bot: "Bot creation",
  modification: "Bot modification",
  subscription: "Pro subscription",
  renewal: "Pro renewal",
}

export const paymentLabel = (payment: Pick<Payment, "kind">, t: Translate) =>
  kinds[payment.kind] ? t(kinds[payment.kind]) : payment.kind

export const money = (cents: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(
    cents / 100,
  )

export const dateTime = (value: Date, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "long",
    timeZone: "Europe/Paris",
  }).format(value)

export const line = (locale: string, label: string, value: string) =>
  `${label}${locale === "fr" ? "\u00a0" : ""}: ${value}`

export const sellerText = [
  publisher.name,
  `SIRET ${publisher.siret}`,
  publisher.address,
  publisher.email,
]
  .filter(Boolean)
  .join("\n")
