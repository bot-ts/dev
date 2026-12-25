import { CostSlider } from "@/components/site/CostSlider"
import { FaqJsonLd, ServiceJsonLd } from "@/components/site/JsonLd"
import { SiteShell } from "@/components/site/SiteShell"
import { Closing, Faq, Plans } from "@/components/site/sections"
import { translator } from "@/lib/i18n"
import { copies, pageMetadata } from "@/lib/marketing"
import type { Locale } from "@/lib/marketing/types"

const description =
  "A complete Discord bot costs 1 €, and so does each change. Pro is 5 € a month for regular creators. The TypeScript framework is free."

export const pricingMetadata = (locale: Locale) => {
  const t = translator(locale)

  return pageMetadata({
    title: t("Pricing: a Discord bot for 1 €"),
    description: t(description),
    page: "pricing",
    locale,
  })
}

const questions = [
  {
    question: "What does 1 € cover?",
    answer:
      "One bot created from your description, with its source code and the guide to put it online. Each later change asked in plain words costs 1 € too.",
  },
  {
    question: "What if the generation fails?",
    answer:
      "You do not pay twice: a failed generation can be started again at no extra cost.",
  },
  {
    question: "When is Pro worth it?",
    answer:
      "From about five bots or changes in a month. Pro costs 5 € per month and includes 10 bots a month and 10 changes per bot a month, then 1 € each.",
  },
  {
    question: "Are there other costs?",
    answer:
      "Hosting is not included. Your bot can run for free on your own computer while it is on, or on a host of your choice, which may charge you.",
  },
] as const

export const PricingPage = ({ locale }: { locale: Locale }) => {
  const t = translator(locale)
  const copy = copies[locale]
  const translated = questions.map(({ question, answer }) => ({
    question: t(question),
    answer: t(answer),
  }))

  return (
    <SiteShell locale={locale} page="pricing">
      <ServiceJsonLd description={t(description)} />
      <FaqJsonLd questions={translated} />
      <section className="container py-16 sm:py-24">
        <h1 className="max-w-3xl text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
          {t("Pay for the bot, not for the month")}
        </h1>
        <p className="mb-12 mt-5 max-w-xl text-lg text-muted-foreground">
          {copy.pricing.text}
        </p>
        <Plans copy={copy.pricing} />
      </section>
      <section className="bg-muted">
        <div className="container py-20 sm:py-28">
          <CostSlider copy={copy.slider} />
        </div>
      </section>
      <Faq title={copy.faqTitle} questions={translated} />
      <Closing copy={copy} />
    </SiteShell>
  )
}
