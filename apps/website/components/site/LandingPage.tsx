import Link from "next/link"
import type { ReactNode } from "react"
import { ChatDemo } from "@/components/site/ChatDemo"
import { CostSlider } from "@/components/site/CostSlider"
import { Film } from "@/components/site/Film"
import { Hero } from "@/components/site/Hero"
import { FaqJsonLd, ServiceJsonLd } from "@/components/site/JsonLd"
import { MadeWith } from "@/components/site/MadeWith"
import { SiteShell } from "@/components/site/SiteShell"
import { Closing, Faq, heading, Plans } from "@/components/site/sections"
import { copies, pathOf } from "@/lib/marketing"
import { type Locale, type PageId, pageIds } from "@/lib/marketing/types"
import { cn } from "@/lib/utils"

export const LandingPage = ({
  locale,
  page,
  children,
}: {
  locale: Locale
  page: PageId
  /** Displayed before the prices */
  children?: ReactNode
}) => {
  const copy = copies[locale]
  const landing = copy.pages[page]
  const { comparison, steps, pricing } = copy

  return (
    <SiteShell locale={locale} page={page}>
      <ServiceJsonLd description={landing.description} />
      <FaqJsonLd questions={landing.faq} />

      <Hero heading={landing.heading} lead={landing.lead} copy={copy}>
        <ChatDemo {...copy.demo} />
      </Hero>

      {landing.points.length > 0 && (
        <section className="container grid grid-cols-1 gap-10 py-20 sm:py-28 lg:grid-cols-3 lg:gap-14">
          {landing.points.map((point) => (
            <div key={point.title} className="rise">
              <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
                {point.title}
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">{point.text}</p>
            </div>
          ))}
        </section>
      )}

      <section className={landing.points.length > 0 ? "bg-muted" : undefined}>
        <div className="container py-20 sm:py-28">
          <CostSlider copy={copy.slider} />
        </div>
      </section>

      <section className="container py-20 sm:py-28">
        <h2 className={cn(heading, "max-w-4xl")}>{comparison.title}</h2>
        <table className="mt-12 block w-full text-left md:table md:table-fixed">
          <thead className="hidden md:table-header-group">
            <tr>
              <td className="w-1/4" />
              <th scope="col" className="p-5 text-lg font-bold">
                {comparison.subscription}
              </th>
              <th
                scope="col"
                className="rounded-t-2xl bg-brand p-5 text-lg font-bold text-white"
              >
                bot.ts
              </th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {comparison.rows.map((row) => (
              <tr
                key={row.topic}
                className="mb-8 block md:mb-0 md:table-row md:border-t"
              >
                <th
                  scope="row"
                  className="block pb-2 text-lg font-semibold md:table-cell md:py-5 md:pr-5 md:text-base"
                >
                  {row.topic}
                </th>
                <td className="block rounded-t-xl border border-b-0 p-4 text-muted-foreground md:table-cell md:border-0 md:p-5">
                  <span className="block text-sm font-semibold md:hidden">
                    {comparison.subscription}
                  </span>
                  {row.subscription}
                </td>
                <td className="block rounded-b-xl bg-brand p-4 font-medium text-white md:table-cell md:rounded-none md:border-t md:border-white/20 md:p-5">
                  <span className="block text-sm font-semibold text-amber-300 md:hidden">
                    bot.ts
                  </span>
                  {row.ours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-10 max-w-2xl text-lg">
          {comparison.developers}{" "}
          <Link
            href="/docs"
            className="font-semibold text-primary underline underline-offset-4"
          >
            {comparison.developersLink}
          </Link>
        </p>
      </section>

      <section className="bg-muted">
        <div className="container py-20 sm:py-28">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14">
            <h2 className={heading}>{steps.title}</h2>
            <Film copy={copy.film} />
          </div>
          <ol className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-14">
            {steps.items.map((step, index) => (
              <li key={step.title} className="rise flex gap-5">
                <span
                  aria-hidden="true"
                  className="font-display text-6xl font-extrabold leading-none text-primary"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-2xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {page === "home" && <MadeWith copy={copy.madeWith} />}

      {children}

      <section id="pricing" className="container py-20 sm:py-28">
        <h2 className={heading}>{pricing.title}</h2>
        <p className="mb-12 mt-4 max-w-xl text-lg text-muted-foreground">
          {pricing.text}
        </p>
        <Plans copy={pricing} />
      </section>

      <Faq title={copy.faqTitle} questions={landing.faq} />

      <nav aria-label={copy.more} className="container pb-20 sm:pb-28">
        <h2 className="text-2xl font-bold">{copy.more}</h2>
        <ul className="mt-5 divide-y border-y">
          {pageIds
            .filter((id) => id !== page)
            .map((id) => (
              <li key={id}>
                <Link
                  href={pathOf(locale, id)}
                  className="block py-4 text-lg font-medium text-primary hover:underline"
                >
                  {copy.pages[id].title}
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      <Closing copy={copy} />
    </SiteShell>
  )
}
