import {
  Boxes,
  Check,
  Container,
  Database,
  FileCode,
  Gauge,
  LayoutDashboard,
  RefreshCw,
  Sparkles,
  SquareTerminal,
  Zap,
} from "lucide-react"
import Link from "next/link"
import { InstallCommand } from "@/components/site/InstallCommand"
import { GitHubIcon } from "@/components/site/icons"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { renderMarkdown } from "@/lib/docs/render"
import { links } from "@/lib/site"
import { cn } from "@/lib/utils"

const features = [
  {
    icon: Zap,
    title: "Multi-runtime",
    text: "Runs on Node.js, Bun and Deno, with npm, yarn, pnpm or bun as package manager.",
  },
  {
    icon: SquareTerminal,
    title: "CLI generation",
    text: "Create projects, commands, listeners, buttons, crons and tables with one command.",
  },
  {
    icon: FileCode,
    title: "File-based architecture",
    text: "Drop a file in the right folder and it is loaded. Path aliases keep imports clean.",
  },
  {
    icon: Gauge,
    title: "Typed arguments",
    text: "Type-safe shell-like arguments for textual commands: positionals, options, flags and rest.",
  },
  {
    icon: Database,
    title: "Built-in ORM",
    text: "Knex-based typed ORM with caching, for SQLite, PostgreSQL and MySQL.",
  },
  {
    icon: LayoutDashboard,
    title: "Local dashboard",
    text: "Optional secured web dashboard to monitor and manage your running bot.",
  },
  {
    icon: Boxes,
    title: "Ready to use",
    text: "Owner commands, system listeners, pagination, help command and logging included.",
  },
  {
    icon: RefreshCw,
    title: "Framework updates",
    text: "Stay up to date with the integrated updater, while every file remains editable.",
  },
  {
    icon: Container,
    title: "Deploy anywhere",
    text: "Dockerfile, compose file and GitHub Actions type checks are generated for you.",
  },
]

const sample = `\`\`\`typescript
// src/commands/hello.ts
import { Command } from "#core/command"

export default new Command({
  name: "hello",
  description: "Greets the author",
  channelType: "all",
  async run(message) {
    await message.channel.send(\`Hello \${message.author}!\`)
  },
})
\`\`\``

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

const Heading = ({ title, text }: { title: string; text?: string }) => (
  <div className="mx-auto mb-10 max-w-2xl text-center">
    <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
    {text && <p className="mt-3 text-muted-foreground">{text}</p>}
  </div>
)

export default async function HomePage() {
  const sampleHtml = await renderMarkdown(sample, "README.md")

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 h-[32rem] bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.18),transparent_65%)]"
        />
        <div className="container relative flex flex-col items-center py-16 text-center sm:py-24">
          <p className="mb-5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            TypeScript framework for discord.js
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            Build Discord bots,{" "}
            <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
              not boilerplate
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            bot.ts gives you a file-based architecture, a CLI, a typed ORM and a
            local dashboard, on Node.js, Bun or Deno.
          </p>
          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="gap-2">
              <Link href="/app" prefetch={false}>
                <Sparkles className="size-4" /> Create a bot from a prompt
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/docs/installation">Get started</Link>
            </Button>
          </div>
          <div className="mt-10 flex w-full justify-center">
            <InstallCommand />
          </div>
        </div>
      </section>

      <section className="container py-16 sm:py-20">
        <Heading
          title="Everything a bot needs"
          text="Configured from the first minute, editable down to the last file."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Card className="h-full">
                <CardHeader>
                  <Icon className="mb-2 size-6 text-primary" />
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{text}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-muted/30">
        <div className="container grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 className="text-3xl font-bold tracking-tight">
              One file, one command
            </h2>
            <p className="mt-3 text-muted-foreground">
              Generate a command with <code className="font-mono">bot add</code>
              , write its logic, and it is loaded. Slash commands, listeners,
              buttons and crons work the same way.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/docs/usage/create-a-command">Command guide</Link>
            </Button>
          </div>
          <div
            className="min-w-0 [&_.shiki]:bg-background"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: highlighted from a constant
            dangerouslySetInnerHTML={{ __html: sampleHtml }}
          />
        </div>
      </section>

      <section id="pricing" className="container py-16 sm:py-20">
        <Heading
          title="Pricing"
          text="The framework is free. Pay only for bots generated from a prompt."
        />
        <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={cn(
                "flex flex-col",
                plan.highlighted && "border-primary ring-1 ring-primary",
              )}
            >
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.text}</CardDescription>
                <p className="pt-3">
                  <span className="text-4xl font-bold">{plan.price}</span>{" "}
                  <span className="text-muted-foreground">{plan.unit}</span>
                </p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-6">
                <ul className="space-y-2 text-sm">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex gap-2">
                      <Check className="size-4 shrink-0 text-primary" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  <Link href={plan.cta.href} prefetch={false}>
                    {plan.cta.label}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container max-w-3xl pb-16 sm:pb-20">
        <Heading title="Frequently asked questions" />
        <div className="divide-y rounded-xl border">
          {faq.map(({ question, answer }) => (
            <details key={question} className="group px-5 py-4">
              <summary className="cursor-pointer font-medium">
                {question}
              </summary>
              <p className="mt-2 text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Button asChild variant="outline" size="lg" className="gap-2">
            <a href={links.github}>
              <GitHubIcon className="size-4" /> Contribute on GitHub
            </a>
          </Button>
        </div>
      </section>
    </>
  )
}
