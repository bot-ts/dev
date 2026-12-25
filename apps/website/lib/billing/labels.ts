import type { JobType, Quota } from "@/lib/billing/quota"
import type { Translate } from "@/lib/i18n/translate"

export function priceLabel(t: Translate, quota: Quota, type: JobType) {
  const { used, included } =
    type === "create" ? quota.creations : quota.modifications
  const left = included - used

  if (left > 0) {
    return t("Included in Pro, {left} of {included} left this month.", {
      left,
      included,
    })
  }

  return t("1 €, paid with Stripe.")
}
