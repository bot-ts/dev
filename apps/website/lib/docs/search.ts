export interface SearchEntry {
  href: string
  title: string
  section?: string
  headings: { id: string; text: string }[]
  content: string
}

export interface SearchResult {
  href: string
  title: string
  section?: string
  excerpt: string
}

const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

const isSubsequence = (needle: string, haystack: string) => {
  let i = 0
  for (const char of haystack) if (char === needle[i]) i++
  return i === needle.length
}

const excerptAround = (content: string, term: string) => {
  const at = Math.max(0, normalize(content).indexOf(term))
  const start = Math.max(0, at - 40)
  return `${start > 0 ? "…" : ""}${content.slice(start, start + 120)}…`
}

export function search(entries: SearchEntry[], query: string): SearchResult[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean)

  if (terms.length === 0) return []

  return entries
    .map((entry) => {
      const title = normalize(entry.title)
      const content = normalize(entry.content)
      let score = 0
      let anchor: string | undefined

      for (const term of terms) {
        const heading = entry.headings.find((h) =>
          normalize(h.text).includes(term),
        )
        let points = 0

        if (title.includes(term)) points += 10
        else if (term.length > 2 && isSubsequence(term, title)) points += 3
        if (heading) {
          points += 5
          anchor ??= heading.id
        }
        if (content.includes(term)) points += 1

        // Every term must match somewhere
        if (points === 0) return { entry, score: 0, anchor }
        score += points
      }

      return { entry, score, anchor }
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ entry, anchor }) => ({
      href: anchor ? `${entry.href}#${anchor}` : entry.href,
      title: entry.title,
      section: entry.section,
      excerpt: excerptAround(entry.content, terms[0]),
    }))
}
