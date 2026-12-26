import { expect, test } from "bun:test"
import { renderMarkdown } from "@/lib/docs/render"
import { legalDocument, legalLinks, legalPages } from "@/lib/legal"
import { mediator, publisher } from "@/lib/legal/company"
import { sitePages } from "@/lib/marketing"
import { locales } from "@/lib/marketing/types"
import { siteUrl } from "@/lib/site"

test("every language links to the three legal pages", () => {
  const paths = legalPages.map(({ path }) => path)
  expect(new Set([...paths, ...sitePages.map(({ path }) => path)]).size).toBe(
    paths.length + sitePages.length,
  )
  for (const locale of locales) {
    const hrefs = legalLinks(locale).map(({ href }) => href)
    expect(hrefs).toHaveLength(3)
    expect(paths).toEqual(expect.arrayContaining(hrefs))
  }
})

test("the terms name the consumer mediator", () => {
  for (const { body } of legalPages
    .filter(({ id }) => id === "terms")
    .map(({ locale, id }) => legalDocument(locale, id)))
    expect(body).toContain(mediator?.address as string)
})

for (const { locale, id, path } of legalPages) {
  test(`${path} is complete and its links exist`, async () => {
    const { body } = legalDocument(locale, id)
    const html = await renderMarkdown(body, "README.md")

    expect(html).toContain(publisher.name)
    expect(html).toContain(publisher.siret)
    expect(html).not.toMatch(/undefined|null|\$\{/)

    const known = [
      ...legalPages.map((page) => page.path),
      "/app/billing",
      "/app/account",
      "/app/withdraw",
      "",
    ].map((known) => siteUrl + known)

    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith(siteUrl)) expect(known).toContain(href)
    }
  })
}
