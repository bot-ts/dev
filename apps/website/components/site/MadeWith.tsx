import { ArrowUpRight } from "lucide-react"
import { heading } from "@/components/site/sections"
import { madeWith } from "@/lib/marketing/madeWith"
import type { Copy } from "@/lib/marketing/types"

export const MadeWith = ({ copy }: { copy: Copy["madeWith"] }) => (
  <section id="made-with" className="container py-20 sm:py-28">
    <h2 className={heading}>{copy.title}</h2>
    <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{copy.text}</p>
    <ul className="mt-12 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
      {madeWith.map(({ id, name, repo }) => (
        <li key={id} className="border-t">
          <a
            href={`https://github.com/${repo}`}
            className="group flex h-full items-start justify-between gap-4 rounded-sm py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0">
              <span className="block text-xl font-bold transition-colors group-hover:text-primary">
                {name}
              </span>
              <span className="mt-1 block text-muted-foreground">
                {copy.bots[id]}
              </span>
              <span className="mt-2 block break-words text-sm text-muted-foreground">
                {repo}
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="mt-1 size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
            />
          </a>
        </li>
      ))}
    </ul>
  </section>
)
