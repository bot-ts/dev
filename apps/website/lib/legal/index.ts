import { en } from "@/lib/legal/en"
import { fr } from "@/lib/legal/fr"
import type { LegalId, LegalLocale } from "@/lib/legal/types"
import type { Locale } from "@/lib/marketing/types"

const documents = { en, fr }

/** The French version is the contract, the other languages read the English one */
export const legalLocaleOf = (locale: Locale): LegalLocale =>
  locale === "fr" ? "fr" : "en"

export const legalDocument = (locale: LegalLocale, id: LegalId) =>
  documents[locale][id]

export const legalPath = (locale: Locale, id: LegalId) => {
  const target = legalLocaleOf(locale)
  return `${target === "fr" ? "/fr" : "/legal"}/${documents[target][id].slug}`
}

const ids: LegalId[] = ["notice", "terms", "privacy"]

export const legalPages = (["en", "fr"] as const).flatMap((locale) =>
  ids.map((id) => ({ locale, id, path: legalPath(locale, id) })),
)

export const legalLinks = (locale: Locale) =>
  ids.map((id) => ({
    label: documents[legalLocaleOf(locale)][id].label,
    href: legalPath(locale, id),
  }))
