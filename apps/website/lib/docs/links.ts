import fs from "node:fs"
import path from "node:path"
import { docsDir, fileToSlug, getPages, slugToHref } from "@/lib/docs/summary"

const gitbookUrl = /^https:\/\/ghom\.gitbook\.io\/bot[.-]ts\/?/

const repository = "https://github.com/bot-ts/dev"

const findFile = (file: string) =>
  [file, `${file}.md`, path.posix.join(file, "README.md")].find((candidate) => {
    const full = path.join(docsDir, candidate)
    return full.endsWith(".md") && fs.existsSync(full)
  })

/** Resolves a link written in `from` (path relative to the docs root) to a site URL */
export function resolveLink(href: string, from: string): string {
  if (gitbookUrl.test(href)) {
    href = `/${href.replace(gitbookUrl, "")}`
  } else if (/^([a-z]+:|#|\/\/)/i.test(href)) {
    return href
  }

  const [target, hash] = href.split("#")
  const relative = decodeURI(
    target.startsWith("/")
      ? target.slice(1)
      : path.posix.join(path.posix.dirname(from), target),
  )
  const suffix = hash ? `#${hash}` : ""

  if (relative.startsWith(".gitbook/assets/")) {
    const asset = relative.slice(".gitbook/assets/".length)
    return `/docs-assets/${encodeURI(asset)}`
  }

  const file = relative === "" ? "README.md" : findFile(relative)

  if (file) return slugToHref(fileToSlug(file)) + suffix

  return `${repository}/blob/master/apps/docs/${relative}${suffix}`
}

export function resolveTitle(url: string, from: string): string {
  const href = resolveLink(url, from)
  return getPages().find((page) => page.href === href)?.title ?? url
}
