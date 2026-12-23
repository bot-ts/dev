import type { JobType, Quota } from "@/lib/billing/quota"

export function priceLabel(quota: Quota, type: JobType) {
  const { used, included } =
    type === "create" ? quota.creations : quota.modifications
  const left = included - used

  if (left > 0) {
    return `Included in Pro, ${left} of ${included} left this month.`
  }

  return "1 €, paid with Stripe."
}
