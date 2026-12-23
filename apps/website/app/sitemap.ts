import type { MetadataRoute } from "next"
import { getPages } from "@/lib/docs/summary"
import { siteUrl } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...getPages().map((page) => page.href)].map((href) => ({
    url: new URL(href, siteUrl).href,
    changeFrequency: "weekly",
    priority: href === "/" ? 1 : 0.7,
  }))
}
