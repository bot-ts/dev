"use client"

import { useEffect } from "react"
import { rememberLocale } from "@/lib/i18n/remember"
import type { Locale } from "@/lib/marketing/types"

/** Carries the language of a translated page over to the app */
export const RememberLocale = ({ locale }: { locale: Locale }) => {
  useEffect(() => rememberLocale(locale), [locale])

  return null
}
