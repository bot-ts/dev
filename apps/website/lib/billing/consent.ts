import type { Message } from "@/lib/i18n/translate"

/** Accepted before the payment, then repeated in the confirmation of the order */
export const consentMessage = (kind: string): Message =>
  kind === "subscription"
    ? "I ask for Pro to start at once. If I withdraw within 14 days, each creation or modification used is deducted from the refund at its normal price, €1."
    : "I ask for the generation to start at once, and I accept that I lose my right of withdrawal: no refund if I change my mind."
