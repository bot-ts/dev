import type { Metadata } from "next"
import { de } from "@/lib/marketing/de"
import { en } from "@/lib/marketing/en"
import { es } from "@/lib/marketing/es"
import { fr } from "@/lib/marketing/fr"
import { pt } from "@/lib/marketing/pt"
import {
  type Copy,
  type Locale,
  locales,
  type PageId,
  pageIds,
} from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"
import { type UseCaseId, useCaseIds } from "@/lib/marketing/useCases/types"
import { siteName } from "@/lib/site"

export const copies: Record<Locale, Copy> = { en, fr, es, de, pt }

export type SitePage = PageId | "pricing" | "bots" | `bots/${UseCaseId}`

const pricingSlugs: Record<Locale, string> = {
  en: "pricing",
  fr: "tarifs",
  es: "precios",
  de: "preise",
  pt: "precos",
}

const slugOf = (locale: Locale, page: SitePage) => {
  if (page === "pricing") return pricingSlugs[locale]
  if (page === "bots") return "bots"

  const useCase = useCaseIds.find((id) => page === `bots/${id}`)
  return useCase
    ? `bots/${useCases[locale][useCase].slug}`
    : copies[locale].pages[page as PageId].slug
}

export const pathOf = (locale: Locale, page: SitePage = "home") =>
  `/${[locale === "en" ? "" : locale, slugOf(locale, page)]
    .filter(Boolean)
    .join("/")}`

const pagesOf = <Page extends SitePage>(pages: readonly Page[]) =>
  locales.flatMap((locale) =>
    pages.map((page) => ({ locale, page, path: pathOf(locale, page) })),
  )

export const landings = pagesOf(pageIds)

export const sitePages = pagesOf<SitePage>([
  ...pageIds,
  "pricing",
  "bots",
  ...useCaseIds.map((id) => `bots/${id}` as const),
])

export const languagesOf = (page: SitePage): Record<string, string> => ({
  ...Object.fromEntries(
    locales.map((locale) => [locale, pathOf(locale, page)]),
  ),
  "x-default": pathOf("en", page),
})

export const pageMetadata = ({
  title,
  description,
  page,
  locale,
}: {
  title: string
  description: string
  page: SitePage
  locale: Locale
}): Metadata => ({
  title,
  description,
  alternates: {
    canonical: pathOf(locale, page),
    languages: languagesOf(page),
  },
  openGraph: {
    type: "website",
    siteName,
    title,
    description,
    url: pathOf(locale, page),
    locale: copies[locale].openGraphLocale,
    images: "/opengraph-image",
  },
})

export const landingMetadata = (locale: Locale, page: PageId) => {
  const { title, description } = copies[locale].pages[page]
  return pageMetadata({ title, description, page, locale })
}
