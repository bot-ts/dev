import { Check, Plus } from "lucide-react"
import Link from "next/link"
import { CtaLink } from "@/components/site/Cta"
import { PromptComposer } from "@/components/site/PromptComposer"
import { Button } from "@/components/ui/button"
import type { Copy, Question } from "@/lib/marketing/types"
import { cn } from "@/lib/utils"

export const heading =
  "text-balance text-3xl font-bold tracking-tight sm:text-5xl"

const planLinks = ["/docs", "/app", "/app/billing"]

export const Plans = ({ copy }: { copy: Copy["pricing"] }) => (
  <div className="grid overflow-hidden rounded-2xl border lg:grid-cols-3">
    {copy.plans.map((plan, index) => {
      const main = index === 1

      return (
        <div
          key={plan.name}
          className={cn(
            "flex flex-col p-6 sm:p-8",
            main ? "bg-brand text-white" : "border-b lg:border-b-0",
          )}
        >
          <h3 className="text-xl font-bold">{plan.name}</h3>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-5xl font-extrabold">
              {plan.price}
            </span>
            <span className={main ? "text-white/90" : "text-muted-foreground"}>
              {plan.unit}
            </span>
          </p>
          <p className={cn("mt-4", !main && "text-muted-foreground")}>
            {plan.text}
          </p>
          <ul className="mb-8 mt-6 space-y-3">
            {plan.perks.map((perk) => (
              <li key={perk} className="flex gap-3">
                <Check
                  className={cn(
                    "mt-0.5 size-5 shrink-0",
                    main ? "text-amber-300" : "text-primary",
                  )}
                />
                {perk}
              </li>
            ))}
          </ul>
          {main ? (
            <CtaLink href={planLinks[index]} className="mt-auto w-full">
              {plan.cta}
            </CtaLink>
          ) : (
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="mt-auto w-full"
            >
              <Link href={planLinks[index]} prefetch={false}>
                {plan.cta}
              </Link>
            </Button>
          )}
        </div>
      )
    })}
  </div>
)

export const Faq = ({
  title,
  questions,
}: {
  title: string
  questions: Question[]
}) => (
  <section
    id="faq"
    className="container grid grid-cols-1 gap-8 py-20 sm:py-28 lg:grid-cols-[1fr_2fr]"
  >
    <h2 className={heading}>{title}</h2>
    <div className="divide-y border-y">
      {questions.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {question}
            <Plus className="size-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
          </summary>
          <p className="max-w-prose pb-6 text-muted-foreground">{answer}</p>
        </details>
      ))}
    </div>
  </section>
)

export const Closing = ({
  copy,
  initial,
}: {
  copy: Copy
  initial?: string
}) => (
  <section className="bg-brand text-white">
    <div className="container py-20 sm:py-28">
      <h2 className={cn(heading, "rise mb-20 text-center sm:text-6xl")}>
        {copy.closing}
      </h2>
      <div className="mx-auto max-w-2xl">
        <PromptComposer copy={copy.prompt} initial={initial} />
      </div>
    </div>
  </section>
)
