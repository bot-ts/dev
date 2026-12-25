import type { Metadata } from "next"
import Link from "next/link"
import { SiteShell } from "@/components/site/SiteShell"
import { Closing } from "@/components/site/sections"
import { copies, pageMetadata } from "@/lib/marketing"
import { useCases } from "@/lib/marketing/useCases"

export const metadata: Metadata = pageMetadata({
  title: "Discord bot ideas to make your own",
  description:
    "Tickets, levels, economy, polls, applications: start from an idea, change the rules, and get your own Discord bot for 1 €.",
  path: "/bots",
})

export default function BotsPage() {
  return (
    <SiteShell>
      <section className="container py-16 sm:py-24">
        <h1 className="max-w-3xl text-balance text-4xl font-extrabold tracking-tight sm:text-6xl">
          Start from an idea, change the rules
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          Each page comes with a description ready to edit. Yours can mix
          several of them, or do something else entirely.
        </p>
        <ul className="mt-12 divide-y border-y">
          {useCases.map((useCase) => (
            <li key={useCase.slug}>
              <Link
                href={`/bots/${useCase.slug}`}
                className="group grid grid-cols-1 gap-2 py-7 md:grid-cols-[1fr_2fr] md:gap-8"
              >
                <h2 className="text-2xl font-bold text-primary group-hover:underline">
                  {useCase.label}
                </h2>
                <p className="text-lg text-muted-foreground">{useCase.lead}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing copy={copies.en} />
    </SiteShell>
  )
}
