import type { ReactNode } from "react"
import { PromptComposer } from "@/components/site/PromptComposer"
import type { Copy } from "@/lib/marketing/types"

const commands = [
  "/top",
  "/ticket",
  "/poll",
  "/balance",
  "/shop",
  "/apply",
  "/play",
  "/remind",
]

export const Hero = ({
  heading,
  lead,
  copy,
  prompt,
  children,
}: {
  heading: string
  lead: string
  copy: Copy
  prompt?: string
  children: ReactNode
}) => (
  <section className="relative overflow-hidden bg-brand text-white">
    <div aria-hidden="true" className="hero-commands">
      {commands.map((command) => (
        <span key={command}>{command}</span>
      ))}
    </div>
    <div className="container relative grid grid-cols-1 items-center gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <h1 className="text-balance text-[2.75rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-[4rem]">
          {heading.replace(/(\d) €/g, "$1\u00a0€")}
        </h1>
        <p className="mb-[4.5rem] mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">
          {lead}
        </p>
        <PromptComposer copy={copy.prompt} initial={prompt} />
      </div>
      {children}
    </div>
  </section>
)
