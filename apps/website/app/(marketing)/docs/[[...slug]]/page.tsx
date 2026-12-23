import { ArrowLeft, ArrowRight, Pencil } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getHeadings, readDoc } from "@/lib/docs/content"
import { renderMarkdown } from "@/lib/docs/render"
import { getPage, getPages } from "@/lib/docs/summary"
import { links } from "@/lib/site"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ slug?: string[] }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getPages().map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage((await params).slug)

  if (!page) return {}

  const { description } = readDoc(page)

  return {
    title: `${page.title} - Docs`,
    description,
    alternates: { canonical: page.href },
    openGraph: { title: page.title, description, url: page.href },
  }
}

export default async function DocPage({ params }: Props) {
  const page = getPage((await params).slug)

  if (!page) notFound()

  const pages = getPages()
  const index = pages.findIndex((other) => other.href === page.href)
  const previous = pages[index - 1]
  const next = pages[index + 1]

  const { description, body } = readDoc(page)
  const headings = getHeadings(body)
  const html = await renderMarkdown(body, page.file)

  // The description is displayed as a lead right under the title
  const titleEnd = html.indexOf("</h1>")
  const [title, content] =
    titleEnd === -1
      ? ["", html]
      : [html.slice(0, titleEnd + 5), html.slice(titleEnd + 5)]

  return (
    <div className="flex gap-8 lg:py-4">
      <article className="min-w-0 max-w-3xl flex-1 pb-12">
        {page.section && (
          <p className="mb-2 text-sm font-medium text-primary">
            {page.section}
          </p>
        )}
        {/* Trusted content: markdown files of this repository */}
        {title && (
          <div
            className="docs-content"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: rendered from the repository docs
            dangerouslySetInnerHTML={{ __html: title }}
          />
        )}
        {description && (
          <p className="mb-6 text-lg text-muted-foreground">{description}</p>
        )}
        <div
          className="docs-content"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: rendered from the repository docs
          dangerouslySetInnerHTML={{ __html: content }}
        />

        <a
          href={`${links.github}/blob/master/apps/docs/${page.file}`}
          className="mt-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          target="_blank"
          rel="noreferrer"
        >
          <Pencil className="size-3.5" /> Edit on GitHub
        </a>

        <nav
          aria-label="Pagination"
          className="mt-6 grid gap-3 border-t pt-6 sm:grid-cols-2"
        >
          {previous && (
            <Link
              href={previous.href}
              className="rounded-lg border p-4 hover:bg-accent"
            >
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="size-3" /> Previous
              </span>
              <span className="font-medium">{previous.title}</span>
            </Link>
          )}
          {next && (
            <Link
              href={next.href}
              className="rounded-lg border p-4 text-right hover:bg-accent sm:col-start-2"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Next <ArrowRight className="size-3" />
              </span>
              <span className="font-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>

      {headings.length > 0 && (
        <aside className="sticky top-20 hidden h-fit max-h-[calc(100svh-6rem)] w-52 shrink-0 overflow-y-auto text-sm xl:block">
          <p className="mb-2 font-semibold">On this page</p>
          <ul className="space-y-1.5 border-l">
            {headings.map((heading) => (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  className={cn(
                    "block pl-3 text-muted-foreground hover:text-foreground",
                    heading.depth === 3 && "pl-6",
                  )}
                >
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  )
}
