import { getSections } from "@/lib/docs/summary"
import { legalLinks } from "@/lib/legal"
import { copies, pathOf } from "@/lib/marketing"
import { pageIds } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"
import { links, siteDescription, siteName, siteUrl } from "@/lib/site"

export const dynamic = "force-static"

const link = (title: string, path: string, description?: string) =>
  `- [${title}](${new URL(path, siteUrl).href})${description ? `: ${description}` : ""}`

export function GET() {
  const { pages } = copies.en

  const lines = [
    `# ${siteName}`,
    "",
    `> ${siteDescription}`,
    "",
    "Prices: 1 € per bot created from a description, 1 € per change, or Pro at 5 € per month. The framework and its CLI are free and open source. Hosting is not included.",
    "",
    "## Service",
    "",
    ...pageIds.map((id) =>
      link(pages[id].title, pathOf("en", id), pages[id].description),
    ),
    link("Pricing", "/pricing"),
    ...Object.values(useCases.en).map(({ title, slug, description }) =>
      link(title, `/bots/${slug}`, description),
    ),
    "",
    ...getSections().flatMap((section) => [
      `## ${section.title || "Documentation"}`,
      "",
      ...section.items.map((page) => link(page.title, page.href)),
      "",
    ]),
    "## Links",
    "",
    link("Source code", links.github),
    link("Discord server", links.discord),
    ...legalLinks("en").map(({ label, href }) => link(label, href)),
  ]

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
