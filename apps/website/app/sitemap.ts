import type { MetadataRoute } from "next"
import { getPages } from "@/lib/docs/summary"
import { legalPages } from "@/lib/legal"
import { languagesOf, sitePages } from "@/lib/marketing"
import { siteUrl } from "@/lib/site"

const absolute = (path: string) => new URL(path, siteUrl).href

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...sitePages.map(({ path, page }) => ({
      url: absolute(path),
      priority: page === "home" ? 1 : 0.9,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languagesOf(page)).map(([language, href]) => [
            language,
            absolute(href),
          ]),
        ),
      },
    })),
    ...legalPages.map(({ path }) => ({ url: absolute(path), priority: 0.3 })),
    ...getPages().map(({ href }) => ({ url: absolute(href), priority: 0.6 })),
  ]
}
