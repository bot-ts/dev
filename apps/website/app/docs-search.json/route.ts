import { getHeadings, readDoc, toPlainText } from "@/lib/docs/content"
import type { SearchEntry } from "@/lib/docs/search"
import { getPages } from "@/lib/docs/summary"

export const dynamic = "force-static"

export function GET() {
  const index: SearchEntry[] = getPages().map((page) => {
    const { description, body } = readDoc(page)

    return {
      href: page.href,
      title: page.title,
      section: page.section,
      headings: getHeadings(body).map(({ id, text }) => ({ id, text })),
      content: toPlainText(`${description ?? ""}\n${body}`),
    }
  })

  return Response.json(index)
}
