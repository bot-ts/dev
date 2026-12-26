import { links, siteUrl } from "@/lib/site"

export type Block =
  | { type: "code"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "text"; text: string }

export type Inline =
  | { type: "text" | "code" | "strong"; text: string }
  | { type: "link"; text: string; href: string }

/** Small subset of Markdown, enough for the answers of the assistant */
export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.split("\n")
  let gap = true

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]

    if (/^\s*```/.test(line)) {
      const code: string[] = []
      while (++index < lines.length && !/^\s*```/.test(lines[index])) {
        code.push(lines[index])
      }
      blocks.push({ type: "code", text: code.join("\n") })
      gap = true
      continue
    }

    if (!line.trim()) {
      gap = true
      continue
    }

    const last = blocks.at(-1)
    const item = line.match(/^\s*([-*]|\d+[.)])\s+(.*)$/)

    if (item) {
      const ordered = /\d/.test(item[1])
      if (last?.type === "list" && last.ordered === ordered) {
        last.items.push(item[2])
      } else {
        blocks.push({ type: "list", ordered, items: [item[2]] })
      }
      gap = false
      continue
    }

    const heading = line.match(/^#{1,6}\s+(.*)$/)
    const text = heading ? `**${heading[1].replaceAll("**", "")}**` : line

    if (last?.type === "text" && !gap && !heading) {
      last.text += ` ${text.trim()}`
    } else {
      blocks.push({ type: "text", text })
    }
    gap = Boolean(heading)
  }

  return blocks
}

/** The model only links to this site and to the known pages of the project */
export function safeHref(href: string): string | null {
  if (!URL.canParse(href, siteUrl)) return null

  const url = new URL(href, siteUrl)
  const known = Object.values(links).some(
    (link) => url.href === link || url.href.startsWith(`${link}/`),
  )

  if (known) return url.href
  if (url.origin !== new URL(siteUrl).origin) return null
  return `${url.pathname}${url.search}${url.hash}`
}

export function parseInline(source: string): Inline[] {
  const parts: Inline[] = []
  const pattern = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let end = 0

  for (const match of source.matchAll(pattern)) {
    if (match.index > end) {
      parts.push({ type: "text", text: source.slice(end, match.index) })
    }

    const [whole, code, strong, label, target] = match
    const href = target && safeHref(target)

    if (code) parts.push({ type: "code", text: code })
    else if (strong) parts.push({ type: "strong", text: strong })
    else if (href) parts.push({ type: "link", text: label, href })
    else parts.push({ type: "text", text: label })

    end = match.index + whole.length
  }

  if (end < source.length) parts.push({ type: "text", text: source.slice(end) })
  return parts
}
