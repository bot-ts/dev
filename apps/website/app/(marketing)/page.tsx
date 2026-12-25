import { Check, Plus } from "lucide-react"
import Link from "next/link"
import { codeToHtml } from "shiki"
import { InstallCommand } from "@/components/site/InstallCommand"
import { LogoMark } from "@/components/site/Logo"
import { Showcase } from "@/components/site/Showcase"
import { Button } from "@/components/ui/button"
import { showcase } from "@/lib/showcase"
import { cn } from "@/lib/utils"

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

const written = [
  "src/tables/wallet.ts",
  "src/listeners/coins.messageCreate.ts",
  "src/slash/balance.ts",
  "src/slash/shop.ts",
  "src/buttons/buy.ts",
]

const plans = [
  {
    name: "Framework",
    price: "Free",
    unit: "open source",
    text: "The framework and the CLI, on your machine.",
    perks: [
      "Unlimited bots",
      "CLI generators",
      "Local dashboard",
      "Community support on Discord",
    ],
    cta: { label: "Read the docs", href: "/docs" },
  },
  {
    name: "Pay as you go",
    price: "1 €",
    unit: "per bot",
    text: "Generate bots from a prompt, without subscription.",
    perks: [
      "1 € per bot created",
      "1 € per modification",
      "Download as zip",
      "Push to GitHub",
    ],
    cta: { label: "Create a bot", href: "/app" },
  },
  {
    name: "Pro",
    price: "5 €",
    unit: "per month",
    text: "For those who build and iterate often.",
    perks: [
      "10 bot creations included each month",
      "10 modifications per bot included each month",
      "Then 1 € per bot or modification",
      "Cancel anytime",
    ],
    cta: { label: "Go Pro", href: "/app/billing" },
    highlighted: true,
  },
]

const faq = [
  {
    question: "Is bot.ts a library?",
    answer:
      "It is a project template with a small core on top of discord.js. Your bot is a normal TypeScript project whose files you can all edit.",
  },
  {
    question: "Do I need the paid service to use the framework?",
    answer:
      "No. The framework, the CLI and the local dashboard are free and open source. Only the generation of bots and modifications from a prompt is paid.",
  },
  {
    question: "What do I get when I create a bot from a prompt?",
    answer:
      "The source code of a complete bot.ts project, to download as a zip or push to a GitHub repository. You host it wherever you want.",
  },
  {
    question: "Do you need my Discord bot token?",
    answer:
      "No. The token stays on your machine, in the .env file of your project.",
  },
  {
    question: "Which databases are supported?",
    answer:
      "SQLite, PostgreSQL and MySQL, through the built-in Knex-based ORM. You can also start without a database.",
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
    <>
      <section className="relative">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-40 top-0 bg-brand"
        />
        <div className="container relative pt-14 text-white sm:pt-20">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div>
              <h1 className="text-balance text-[2.75rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                Every file teaches your bot a new trick
              </h1>
              <p className="mt-6 max-w-xl text-lg text-white/90">
                bot.ts is the TypeScript framework for discord.js where a
                command, a button or a scheduled task is just one file. The CLI
                writes the first draft.
              </p>
            </div>
            <div className="space-y-6">
              <InstallCommand />
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-blue-700 hover:bg-white/90"
                >
                  <Link href="/docs/installation">Get started</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  className="bg-white/15 text-white hover:bg-white/25"
                >
                  <Link href="/app" prefetch={false}>
                    Create from a prompt
                  </Link>
                </Button>
              </div>
            </div>
          </div>
          <div className="mt-12 sm:mt-16">
            <Showcase items={items} />
          </div>
        </div>
      </section>

      <section className="container py-20 sm:py-28">
        <h2 className="max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
          Everything a bot needs, and every file is yours
        </h2>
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

      <section className="bg-muted">
        <div className="container grid grid-cols-1 items-center gap-10 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">
              Or describe it, and get the project
            </h2>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Write what your bot should do. You get a complete bot.ts project,
              to download or push to GitHub, then to change by hand or with
              another prompt.
            </p>
            <Button asChild size="lg" className="mt-8 w-full sm:w-auto">
              <Link href="/app" prefetch={false}>
                Create a bot for 1 €
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-brand px-5 py-4 text-white">
              Members earn coins when they talk. Add /balance, and a shop where
              they buy roles with buttons.
            </p>
            <div className="flex items-end gap-3">
              <LogoMark className="logo-awake size-10 shrink-0" />
              <ul className="min-w-0 flex-1 rounded-2xl rounded-bl-md border bg-card px-5 py-4 font-mono text-[13px] leading-7">
                {written.map((path) => (
                  <li key={path} className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-primary" />
                    <span className="truncate">{path}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="container py-20 sm:py-28">
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
          The framework is free
        </h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          You only pay for the bots generated from a prompt.
        </p>
        <div className="mt-12 grid overflow-hidden rounded-2xl border lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col p-6 sm:p-8",
                plan.highlighted
                  ? "bg-brand text-white"
                  : "border-b lg:border-b-0 lg:border-r",
              )}
            >
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <p
                className={cn(
                  "mt-1 lg:min-h-12",
                  plan.highlighted ? "text-white/90" : "text-muted-foreground",
                )}
              >
                {plan.text}
              </p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-5xl font-extrabold">
                  {plan.price}
                </span>
                {plan.unit}
              </p>
              <ul className="mb-8 mt-6 space-y-2.5">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex gap-2.5">
                    <Check
                      className={cn(
                        "mt-1 size-4 shrink-0",
                        !plan.highlighted && "text-primary",
                      )}
                    />
                    {perk}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                variant={plan.highlighted ? "default" : "outline"}
                className={cn(
                  "mt-auto",
                  plan.highlighted &&
                    "bg-white text-blue-700 hover:bg-white/90",
                )}
              >
                <Link href={plan.cta.href} prefetch={false}>
                  {plan.cta.label}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section
        id="faq"
        className="container grid grid-cols-1 gap-8 pb-20 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16"
      >
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Questions
        </h2>
        <div className="divide-y border-y">
          {faq.map(({ question, answer }) => (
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
    </>
  )
}
