import type { MetadataRoute } from "next"
import { getPages } from "@/lib/docs/summary"
import { landings, languagesOf } from "@/lib/marketing"
import { useCases } from "@/lib/marketing/useCases"
import { siteUrl } from "@/lib/site"

const absolute = (path: string) => new URL(path, siteUrl).href

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/pricing",
    "/bots",
    ...useCases.map(({ slug }) => `/bots/${slug}`),
    ...getPages().map((page) => page.href),
  ]

  return [
    ...landings.map(({ path, page }) => ({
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
    ...paths.map((path) => ({
      url: absolute(path),
      priority: path.startsWith("/docs") ? 0.6 : 0.9,
    })),
  ]
}
