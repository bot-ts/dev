import fs from "node:fs"
import path from "node:path"

export const docsDir = path.join(process.cwd(), "../docs")

export interface DocPage {
  title: string
  file: string
  slug: string[]
  href: string
  section?: string
}

export interface DocSection {
  title?: string
  items: ({ title: string; href: string } & Partial<DocPage>)[]
}

export const fileToSlug = (file: string): string[] =>
  file
    .replace(/\\/g, "/")
    .replace(/\.md$/i, "")
    .split("/")
    .filter((part, i, parts) => {
      return !(i === parts.length - 1 && part.toLowerCase() === "readme")
    })

export const slugToHref = (slug: string[]) => ["/docs", ...slug].join("/")

export function getSections(): DocSection[] {
  const summary = fs.readFileSync(path.join(docsDir, "SUMMARY.md"), "utf-8")
  const sections: DocSection[] = [{ items: [] }]

  for (const line of summary.split(/\r?\n/)) {
    const heading = line.match(/^##\s+(.+)$/)

    if (heading) {
      sections.push({ title: heading[1].trim(), items: [] })
      continue
    }

    const link = line.match(/^\s*[-*]\s+\[([^\]]+)]\(([^)\s]+)/)

    if (!link) continue

    const [, title, target] = link
    const section = sections[sections.length - 1]

    if (/^https?:\/\//.test(target)) {
      section.items.push({ title, href: target })
    } else if (fs.existsSync(path.join(docsDir, target))) {
      const slug = fileToSlug(target)

      section.items.push({
        title,
        slug,
        file: target,
        href: slugToHref(slug),
        section: section.title,
      })
    }
  }

  return sections.filter((section) => section.items.length > 0)
}

export const getPages = (): DocPage[] =>
  getSections()
    .flatMap((section) => section.items)
    .filter((item): item is DocPage => item.file !== undefined)

export const getPage = (slug: string[] = []) =>
  getPages().find((page) => page.slug.join("/") === slug.join("/"))
