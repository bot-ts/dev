import rehypeShiki from "@shikijs/rehype"
import type { Element, Root } from "hast"
import rehypeRaw from "rehype-raw"
import rehypeSlug from "rehype-slug"
import rehypeStringify from "rehype-stringify"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"
import { SKIP, visit } from "unist-util-visit"
import { transformGitbook } from "@/lib/docs/gitbook"
import { resolveLink, resolveTitle } from "@/lib/docs/links"

// Stored with git LFS and weighing more than 100 MB: linked instead of embedded
const heavyImages = ["bot.ts-helloworld.webp"]

function rehypeDocs(options: { from: string }) {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      const { properties } = node

      // markdown wraps the tab radios and labels in a paragraph, which would
      // break the sibling selectors used to display the active panel
      if (String(properties.className).includes("gb-tabs")) {
        node.children = node.children.flatMap((child) =>
          child.type === "element" && child.tagName === "p"
            ? child.children
            : [child],
        )
      }

      if (node.tagName === "a" && typeof properties.href === "string") {
        const title = node.children[0]

        // GitBook "mention" links display the title of the target page
        if (properties.title === "mention" && title?.type === "text") {
          title.value = resolveTitle(properties.href, options.from)
          delete properties.title
        }

        properties.href = resolveLink(properties.href, options.from)
      }

      if (node.tagName === "img" && typeof properties.src === "string") {
        const src = properties.src

        if (heavyImages.some((name) => src.endsWith(name))) {
          node.tagName = "a"
          node.properties = { href: src, target: "_blank", rel: ["noreferrer"] }
          node.children = [
            {
              type: "text",
              value: `▶ Watch the demo: ${properties.alt} (animation, 120 MB)`,
            },
          ]
          return
        }

        properties.src = resolveLink(src, options.from)
        properties.loading = "lazy"
      }

      if (node.tagName === "table" && parent && index !== undefined) {
        const isWrapped =
          parent.type === "element" &&
          String(parent.properties.className).includes("table-wrapper")

        if (!isWrapped) {
          parent.children[index] = {
            type: "element",
            tagName: "div",
            properties: { className: ["table-wrapper"] },
            children: [node],
          }
          return [SKIP, index]
        }
      }
    })
  }
}

export async function renderMarkdown(markdown: string, from: string) {
  const source = transformGitbook(markdown, (url) => resolveTitle(url, from))

  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(rehypeDocs, { from })
    .use(rehypeShiki, {
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
      fallbackLanguage: "text",
      defaultLanguage: "text",
    })
    .use(rehypeStringify)
    .process(source)

  return String(result)
}
