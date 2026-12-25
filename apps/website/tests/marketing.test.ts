import { expect, test } from "bun:test"
import { copies, languagesOf, sitePages } from "@/lib/marketing"
import { locales, pageIds } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"

test("one path per language and page", () => {
  expect(new Set(sitePages.map(({ path }) => path)).size).toBe(sitePages.length)
  for (const page of pageIds) {
    expect(Object.keys(languagesOf(page))).toHaveLength(locales.length + 1)
  }
})

test("titles and descriptions fit a search result", () => {
  const texts = [
    ...locales.flatMap((locale) => Object.values(useCases[locale])),
    ...locales.flatMap((locale) => Object.values(copies[locale].pages)),
  ]
  for (const { title, description } of texts) {
    expect(title.length, title).toBeLessThanOrEqual(65)
    expect(description.length, description).toBeLessThanOrEqual(170)
  }
})
