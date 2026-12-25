import Link from "next/link"
import { ChatDemo } from "@/components/site/ChatDemo"
import { Hero } from "@/components/site/Hero"
import { FaqJsonLd, ServiceJsonLd } from "@/components/site/JsonLd"
import { SiteShell } from "@/components/site/SiteShell"
import { Closing, Faq, heading } from "@/components/site/sections"
import { translator } from "@/lib/i18n"
import { copies, pageMetadata, pathOf } from "@/lib/marketing"
import type { Locale } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"
import { type UseCaseId, useCaseIds } from "@/lib/marketing/useCases/types"

export const metadataOfUseCase = (locale: Locale, id: UseCaseId) => {
  const { title, description } = useCases[locale][id]
  return pageMetadata({ title, description, page: `bots/${id}`, locale })
}

export const UseCasePage = ({
  locale,
  id,
}: {
  locale: Locale
  id: UseCaseId
}) => {
  const t = translator(locale)
  const copy = copies[locale]
  const useCase = useCases[locale][id]

  return (
    <SiteShell locale={locale} page={`bots/${id}`}>
      <ServiceJsonLd description={useCase.description} />
      <FaqJsonLd questions={useCase.faq} />
      <Hero
        heading={useCase.heading}
        lead={useCase.lead}
        copy={copy}
        prompt={useCase.prompt}
      >
        <ChatDemo channel={useCase.channel} lines={useCase.lines} />
      </Hero>

      <section className="container py-20 sm:py-28">
        <h2 className={heading}>{t("What to put in your description")}</h2>
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-14">
          {useCase.details.map((detail) => (
            <div key={detail.title} className="rise">
              <h3 className="text-2xl font-bold">{detail.title}</h3>
              <p className="mt-3 text-lg text-muted-foreground">
                {detail.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted">
        <div className="container grid grid-cols-1 gap-8 py-20 sm:py-28 lg:grid-cols-2">
          <div>
            <h2 className={heading}>{t("Then ask for more, 1 € at a time")}</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t(
                "Your bot grows when you need it to. In between, it costs nothing here.",
              )}
            </p>
          </div>
          <ul className="space-y-4">
            {useCase.next.map((change) => (
              <li
                key={change}
                className="rise rounded-2xl rounded-bl-none bg-card px-5 py-4 text-lg"
              >
                {change}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq title={copy.faqTitle} questions={useCase.faq} />

      <nav
        aria-label={t("Other bot ideas")}
        className="container pb-20 sm:pb-28"
      >
        <h2 className="text-2xl font-bold">{t("Other bot ideas")}</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {useCaseIds
            .filter((other) => other !== id)
            .map((other) => (
              <li key={other}>
                <Link
                  href={pathOf(locale, `bots/${other}`)}
                  className="idea block rounded-full bg-secondary px-5 py-3 font-medium hover:bg-primary hover:text-primary-foreground"
                >
                  {useCases[locale][other].label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      <Closing copy={copy} initial={useCase.prompt} />
    </SiteShell>
  )
}
