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
import { siteName } from "@/lib/site"

export const copies: Record<Locale, Copy> = { en, fr, es, de, pt }

export const pathOf = (locale: Locale, page: PageId = "home") =>
  `/${[locale === "en" ? "" : locale, copies[locale].pages[page].slug]
    .filter(Boolean)
    .join("/")}`

export const landings = locales.flatMap((locale) =>
  pageIds.map((page) => ({ locale, page, path: pathOf(locale, page) })),
)

export const languagesOf = (page: PageId): Record<string, string> => ({
  ...Object.fromEntries(
    locales.map((locale) => [locale, pathOf(locale, page)]),
  ),
  "x-default": pathOf("en", page),
})

export const pageMetadata = ({
  title,
  description,
  path,
  locale = "en",
  languages,
}: {
  title: string
  description: string
  path: string
  locale?: Locale
  languages?: Record<string, string>
}): Metadata => ({
  title,
  description,
  alternates: { canonical: path, languages },
  openGraph: {
    type: "website",
    siteName,
    title,
    description,
    url: path,
    locale: copies[locale].openGraphLocale,
    images: "/opengraph-image",
  },
})

export const landingMetadata = (locale: Locale, page: PageId) =>
  pageMetadata({
    ...copies[locale].pages[page],
    path: pathOf(locale, page),
    locale,
    languages: languagesOf(page),
  })
