import type { MadeWithId } from "@/lib/marketing/madeWith"
import type { ChatLine as ShowcaseLine } from "@/lib/showcase"

export const locales = ["en", "fr", "es", "de", "pt"] as const
export type Locale = (typeof locales)[number]

/** English lives at the root, the other languages under their code */
export const localeOf = (pathname: string): Locale =>
  locales.find((locale) => locale === pathname.split("/")[1]) ?? "en"

export const pageIds = ["home", "ai", "noCode", "own"] as const
export type PageId = (typeof pageIds)[number]

export interface ChatLine extends Omit<ShowcaseLine, "button"> {
  /** The visitor can press it: the bot answers with the reply */
  button?: { label: string; reply: string }
}

export interface Question {
  question: string
  answer: string
}

export interface Landing {
  /** Empty for the home page */
  slug: string
  /** Name of the page in the links of the other pages */
  label: string
  title: string
  description: string
  heading: string
  lead: string
  points: { title: string; text: string }[]
  faq: Question[]
}

export interface Plan {
  name: string
  price: string
  unit: string
  text: string
  perks: string[]
  cta: string
}

export interface Copy {
  name: string
  openGraphLocale: string
  nav: { docs: string; pricing: string; faq: string; menu: string }
  create: string
  prompt: {
    label: string
    placeholder: string
    submit: string
    note: string
    ideas: { label: string; prompt: string }[]
  }
  demo: { channel: string; lines: ChatLine[] }
  slider: {
    title: string
    text: string
    months: string
    changes: string
    subscription: string
    ours: string
    note: string
  }
  comparison: {
    title: string
    subscription: string
    rows: { topic: string; subscription: string; ours: string }[]
    developers: string
    developersLink: string
  }
  film: { watch: string; title: string }
  steps: { title: string; items: { title: string; text: string }[] }
  madeWith: { title: string; text: string; bots: Record<MadeWithId, string> }
  pricing: {
    title: string
    text: string
    plans: [framework: Plan, single: Plan, pro: Plan]
  }
  faqTitle: string
  closing: string
  more: string
  footer: { tagline: string; languages: string }
  pages: Record<PageId, Landing>
}
