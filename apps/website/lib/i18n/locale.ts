import { type Locale, locales } from "@/lib/marketing/types"

export const localeCookie = "locale"

export const isLocale = (value: unknown): value is Locale =>
  locales.some((locale) => locale === value)

/** Best supported language of an Accept-Language header */
export const negotiateLocale = (header: string | null | undefined): Locale =>
  (header ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...parameters] = entry.trim().split(";")
      const quality = parameters
        .map((parameter) => /^\s*q=([\d.]+)\s*$/.exec(parameter)?.[1])
        .find(Boolean)

      return {
        language: tag.toLowerCase().split("-")[0],
        quality: quality === undefined ? 1 : Number(quality),
      }
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality)
    .map(({ language }) => language)
    .find(isLocale) ?? "en"
