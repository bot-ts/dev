"use client"

import { useTranslate } from "@/components/i18n/I18nProvider"
import { consentMessage } from "@/lib/billing/consent"

/** Never checked in advance: the consent must be an act of the buyer */
export const ConsentCheckbox = ({ kind }: { kind: string }) => {
  const t = useTranslate()

  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input
        type="checkbox"
        name="consent"
        required
        className="mt-0.5 size-4 shrink-0 accent-primary"
      />
      <span>{t(consentMessage(kind))}</span>
    </label>
  )
}
