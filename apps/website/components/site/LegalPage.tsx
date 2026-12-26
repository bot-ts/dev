import type { Metadata } from "next"
import { SiteShell } from "@/components/site/SiteShell"
import { renderMarkdown } from "@/lib/docs/render"
import { legalDocument, legalPath } from "@/lib/legal"
import { LEGAL_UPDATED } from "@/lib/legal/company"
import type { LegalId, LegalLocale } from "@/lib/legal/types"

interface Props {
  locale: LegalLocale
  id: LegalId
}

export const legalMetadata = ({ locale, id }: Props): Metadata => {
  const { title, description } = legalDocument(locale, id)

  return {
    title,
    description,
    alternates: {
      canonical: legalPath(locale, id),
      languages: { en: legalPath("en", id), fr: legalPath("fr", id) },
    },
  }
}

export async function LegalPage({ locale, id }: Props) {
  const { title, body } = legalDocument(locale, id)
  const date = new Date(LEGAL_UPDATED).toLocaleDateString(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  })

  return (
    <SiteShell locale={locale} legal={id}>
      <article className="container py-12 sm:py-20">
        <div className="max-w-3xl">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mb-8 mt-4 text-sm text-muted-foreground">
            {locale === "fr" ? "Mise à jour :" : "Updated:"} {date}
          </p>
          <div
            className="docs-content"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: rendered from the texts of this repository
            dangerouslySetInnerHTML={{
              __html: await renderMarkdown(body, "README.md"),
            }}
          />
        </div>
      </article>
    </SiteShell>
  )
}
