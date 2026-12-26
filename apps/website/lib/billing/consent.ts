import type { Message } from "@/lib/i18n/translate"

/** Accepted before the payment, then repeated in the confirmation of the order */
export const consentMessage = (kind: string): Message =>
  kind === "subscription"
    ? "I ask for Pro to start at once. If I withdraw within 14 days, the days already used are not refunded."
    : "I ask for the generation to start at once, and I accept that I lose my right of withdrawal: no refund if I change my mind."
