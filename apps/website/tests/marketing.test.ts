import { expect, test } from "bun:test"
import { copies, landings, languagesOf } from "@/lib/marketing"
import { locales, pageIds } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"

test("one path per language and page", () => {
  expect(landings).toHaveLength(locales.length * pageIds.length)
  expect(new Set(landings.map(({ path }) => path)).size).toBe(landings.length)
  expect(new Set(useCases.map(({ slug }) => slug)).size).toBe(useCases.length)
  for (const page of pageIds) {
    expect(Object.keys(languagesOf(page))).toHaveLength(locales.length + 1)
  }
})

test("titles and descriptions fit a search result", () => {
  const texts = [
    ...useCases,
    ...locales.flatMap((locale) => Object.values(copies[locale].pages)),
  ]
  for (const { title, description } of texts) {
    expect(title.length, title).toBeLessThanOrEqual(65)
    expect(description.length, description).toBeLessThanOrEqual(170)
  }
})
