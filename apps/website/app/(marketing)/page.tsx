import type { Metadata } from "next"
import Link from "next/link"
import { codeToHtml } from "shiki"
import { InstallCommand } from "@/components/site/InstallCommand"
import { LandingPage } from "@/components/site/LandingPage"
import { Showcase } from "@/components/site/Showcase"
import { heading } from "@/components/site/sections"
import { Button } from "@/components/ui/button"
import { landingMetadata } from "@/lib/marketing"
import { showcase } from "@/lib/showcase"

export const metadata: Metadata = landingMetadata("en", "home")

const features = [
  {
    title: "Write",
    items: [
      {
        title: "File-based",
        text: "Drop a file in the right folder and it is loaded, with hot reload in development.",
      },
      {
        title: "Typed arguments",
        text: "Positionals, options, flags and rest for text commands, typed up to your code.",
      },
      {
        title: "Built-in ORM",
        text: "Typed tables with caching and migrations, on SQLite, PostgreSQL or MySQL.",
      },
    ],
  },
  {
    title: "Run",
    items: [
      {
        title: "Any runtime",
        text: "Node.js, Bun or Deno, with npm, yarn, pnpm or bun.",
      },
      {
        title: "Local dashboard",
        text: "An optional secured page to watch your bot and switch its features per server.",
      },
      {
        title: "Batteries included",
        text: "Help command, owner commands, pagination and logs are already there.",
      },
    ],
  },
  {
    title: "Ship",
    items: [
      {
        title: "Generators",
        text: "The CLI creates projects, commands, listeners, buttons, crons and tables.",
      },
      {
        title: "Updates",
        text: "Update the framework with one command and keep the files you changed.",
      },
      {
        title: "Docker and CI",
        text: "A Dockerfile, a compose file and type checks on GitHub come with each project.",
      },
    ],
  },
]

export default async function HomePage() {
  const items = await Promise.all(
    showcase.map(async (item) => ({
      ...item,
      html: await codeToHtml(item.code, {
        lang: "typescript",
        themes: { light: "github-light", dark: "github-dark" },
        defaultColor: false,
      }),
    })),
  )

  return (
    <LandingPage locale="en" page="home">
      <section id="developers" className="container py-20 sm:py-28">
        <div className="mb-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <h2 className={heading}>You code? The framework is free</h2>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">
              A command, a button or a scheduled task is one TypeScript file on
              top of discord.js. The CLI writes the first draft.
            </p>
          </div>
          <div className="space-y-4 rounded-2xl bg-brand p-5 text-white">
            <InstallCommand />
            <Button
              asChild
              size="lg"
              className="w-full bg-white text-blue-700 hover:bg-white/90"
            >
              <Link href="/docs/installation">Get started</Link>
            </Button>
          </div>
        </div>
        <Showcase items={items} />
        <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-12">
          {features.map((group) => (
            <div key={group.title}>
              <h3 className="border-b-2 border-primary pb-3 text-xl font-bold text-primary">
                {group.title}
              </h3>
              <dl className="divide-y">
                {group.items.map((item) => (
                  <div key={item.title} className="py-5">
                    <dt className="font-semibold">{item.title}</dt>
                    <dd className="mt-1 text-muted-foreground">{item.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </LandingPage>
  )
}
