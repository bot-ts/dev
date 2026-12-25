import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChatDemo } from "@/components/site/ChatDemo"
import { Hero } from "@/components/site/Hero"
import { FaqJsonLd, ServiceJsonLd } from "@/components/site/JsonLd"
import { SiteShell } from "@/components/site/SiteShell"
import { Closing, Faq, heading } from "@/components/site/sections"
import { copies, pageMetadata } from "@/lib/marketing"
import { useCases } from "@/lib/marketing/useCases"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () => useCases.map(({ slug }) => ({ slug }))

const find = async ({ params }: Props) => {
  const { slug } = await params
  return useCases.find((useCase) => useCase.slug === slug)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const useCase = await find(props)
  if (!useCase) return {}

  return pageMetadata({
    title: useCase.title,
    description: useCase.description,
    path: `/bots/${useCase.slug}`,
  })
}

export default async function UseCasePage(props: Props) {
  const useCase = await find(props)
  if (!useCase) notFound()

  const { en } = copies

  return (
    <SiteShell>
      <ServiceJsonLd description={useCase.description} />
      <FaqJsonLd questions={useCase.faq} />
      <Hero
        heading={useCase.heading}
        lead={useCase.lead}
        copy={en}
        prompt={useCase.prompt}
      >
        <ChatDemo channel={useCase.channel} lines={useCase.lines} />
      </Hero>

      <section className="container py-20 sm:py-28">
        <h2 className={heading}>What to put in your description</h2>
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
            <h2 className={heading}>Then ask for more, 1 € at a time</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Your bot grows when you need it to. In between, it costs nothing
              here.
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

      <Faq title={en.faqTitle} questions={useCase.faq} />

      <nav aria-label="Other bot ideas" className="container pb-20 sm:pb-28">
        <h2 className="text-2xl font-bold">Other bot ideas</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {useCases
            .filter(({ slug }) => slug !== useCase.slug)
            .map(({ slug, label }) => (
              <li key={slug}>
                <Link
                  href={`/bots/${slug}`}
                  className="idea block rounded-full bg-secondary px-5 py-3 font-medium hover:bg-primary hover:text-primary-foreground"
                >
                  {label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      <Closing copy={en} initial={useCase.prompt} />
    </SiteShell>
  )
}
