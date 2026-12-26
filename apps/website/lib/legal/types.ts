export type LegalId = "notice" | "terms" | "privacy"
export type LegalLocale = "en" | "fr"

export interface LegalDocument {
  slug: string
  /** Name in the footer */
  label: string
  title: string
  description: string
  /** Markdown */
  body: string
}
