"use client"

import { Check, Copy, Download, ExternalLink } from "lucide-react"
import Link from "next/link"
import { type ReactNode, useEffect, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { celebrate } from "@/lib/confetti"
import { inviteUrl, type LaunchInfo } from "@/lib/launch/info"
import { links } from "@/lib/site"
import { cn } from "@/lib/utils"

const reference = (name: string, source: string) => `${name}=\${{${source}}}`

const PORTAL = "https://discord.com/developers/applications"

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="font-medium text-foreground underline underline-offset-4"
  >
    {children}
  </a>
)

const B = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-foreground">{children}</strong>
)

const List = ({ children }: { children: ReactNode }) => (
  <ol className="list-decimal space-y-2 pl-5 marker:text-muted-foreground">
    {children}
  </ol>
)

function Command({ children }: { children: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <div className="my-2 flex items-start gap-2 rounded-lg bg-muted py-1 pl-3 pr-1 text-foreground">
      <pre className="min-w-0 flex-1 whitespace-pre-wrap py-2 font-mono text-[13px] [overflow-wrap:anywhere]">
        {children}
      </pre>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Copy"
        className="shrink-0"
        onClick={async () => {
          await navigator.clipboard.writeText(children)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </Button>
    </div>
  )
}

const Choices = ({
  items,
}: {
  items: { id: string; label: string; content: ReactNode }[]
}) => (
  <Tabs defaultValue={items[0].id}>
    <TabsList className="h-auto w-full flex-wrap justify-start">
      {items.map((item) => (
        <TabsTrigger key={item.id} value={item.id} className="py-1.5">
          {item.label}
        </TabsTrigger>
      ))}
    </TabsList>
    {items.map((item) => (
      <TabsContent key={item.id} value={item.id} className="mt-4 space-y-3">
        {item.content}
      </TabsContent>
    ))}
  </Tabs>
)

const Question = ({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) => (
  <details className="border-b py-3 last:border-0">
    <summary className="cursor-pointer font-medium text-foreground">
      {title}
    </summary>
    <div className="mt-2 text-muted-foreground">{children}</div>
  </details>
)

type Saved = { done: string[]; applicationId: string }

function useSaved(botId: string) {
  const key = `launch:${botId}`
  const [saved, setSaved] = useState<Saved>({ done: [], applicationId: "" })

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? "null")
      if (stored) setSaved(stored)
    } catch {}
  }, [key])

  const save = (change: Partial<Saved>) => {
    const next = { ...saved, ...change }
    setSaved(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }

  return [saved, save] as const
}

export function LaunchGuide({
  botId,
  zipName,
  prefix,
  repo,
  runtime,
  info,
}: {
  botId: string
  zipName: string
  prefix: string
  repo: string | null
  runtime: { label: string; url: string; run: string; image: string }
  info: LaunchInfo
}) {
  const [{ done, applicationId }, save] = useSaved(botId)
  const validId = /^\d{17,20}$/.test(applicationId)
  const server = info.database === "pg" || info.database === "mysql2"
  const serverName = info.database === "pg" ? "PostgreSQL" : "MySQL"

  const download = (
    <Button asChild variant="outline" className="gap-2">
      <a href={`/app/api/bots/${botId}/zip`} download>
        <Download className="size-4" /> Download zip
      </a>
    </Button>
  )

  const needs = (
    <>
      <li>
        Install <A href={runtime.url}>{runtime.label}</A>, with the default
        choices.
      </li>
      {server && (
        <li>
          Install and open{" "}
          <A href="https://www.docker.com/products/docker-desktop/">
            Docker Desktop
          </A>
          : it runs the {serverName} database of your bot.
        </li>
      )}
    </>
  )

  const answers = (
    <li>
      Paste your token when the window asks for it. It is written in the{" "}
      <code>.env</code> file of the folder and never sent to us. The rest is
      configured for you.
    </li>
  )

  const github = (
    <li>
      {repo ? (
        <>
          Your code is on GitHub: <B>{repo}</B>. Push it again after each
          modification.
        </>
      ) : (
        <>
          On{" "}
          <Link
            href={`/app/bots/${botId}`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            the page of your bot
          </Link>
          , use <B>Push to GitHub</B>. A private repository is fine.
        </>
      )}
    </li>
  )

  const variables = (
    <>
      copy the whole content of the <code>.env</code> file from the folder of
      step 2, then change <code>BOT_MODE</code> to <code>production</code>
    </>
  )

  const hosts = [
    {
      id: "railway",
      label: "Railway",
      content: (
        <>
          <p>
            The simplest one. Trial with $5 of credit for 30 days, then{" "}
            <A href="https://railway.com/pricing">from $5 a month</A>.
          </p>
          <List>
            {github}
            <li>
              On <A href="https://railway.com/new">Railway</A>, choose{" "}
              <B>GitHub repo</B>, then your repository and <B>Add variables</B>.
              The Dockerfile of the bot is detected.
            </li>
            <li>
              In <B>Variables</B>, open the <B>RAW Editor</B> and {variables}.
            </li>
            {server ? (
              <li>
                Add a {serverName} database to the project, then these variables
                to the bot:
                <Command>
                  {[
                    reference("DB_HOST", "Postgres.PGHOST"),
                    reference("DB_PORT", "Postgres.PGPORT"),
                    reference("DB_USER", "Postgres.PGUSER"),
                    reference("DB_PASSWORD", "Postgres.PGPASSWORD"),
                    reference("DB_DATABASE", "Postgres.PGDATABASE"),
                  ].join("\n")}
                </Command>
              </li>
            ) : (
              <li>
                Right-click the empty area around your bot, choose <B>Volume</B>{" "}
                (the storage of your data), attach it to the bot with the mount
                path <code>/app/data</code>. Without it, the data is lost at
                each update.
              </li>
            )}
            <li>
              Click <B>Deploy</B>, then open the logs: <code>ok i'm ready</code>{" "}
              means that your bot is online.
            </li>
          </List>
        </>
      ),
    },
    {
      id: "render",
      label: "Render",
      content: (
        <>
          <p>
            <A href="https://render.com/pricing">From about $7 a month</A>. The
            free instances do not support bots.
          </p>
          <List>
            {github}
            <li>
              On <A href="https://dashboard.render.com">Render</A>, click{" "}
              <B>New</B>, choose <B>Background Worker</B> and connect your
              repository. The language is <B>Docker</B>.
            </li>
            <li>
              In the environment variables, choose <B>Import from .env</B> and{" "}
              {variables}.
            </li>
            {server ? (
              <li>
                Create a {serverName} database and copy its host, port, user,
                password and name in <code>DB_HOST</code>, <code>DB_PORT</code>,{" "}
                <code>DB_USER</code>, <code>DB_PASSWORD</code> and{" "}
                <code>DB_DATABASE</code>.
              </li>
            ) : (
              <li>
                In <B>Advanced</B>, add a disk with the mount path{" "}
                <code>/app/data</code>: 1 GB is enough. Without it, the data is
                lost at each update.
              </li>
            )}
            <li>
              Click <B>Deploy</B>, then look for <code>ok i'm ready</code> in
              the logs.
            </li>
          </List>
        </>
      ),
    },
    {
      id: "vps",
      label: "VPS",
      content: (
        <>
          <p>
            A small Linux server (VPS) from Hetzner, OVHcloud or another
            provider costs about 5 € a month and can run several bots. Choose
            Ubuntu, 2 GB of memory or more.
          </p>
          <List>
            <li>
              On your computer, open a terminal in the folder of the zip
              (Windows: right-click an empty area of the folder, then{" "}
              <B>Open in Terminal</B>). Send the zip, replacing{" "}
              <code>SERVER_IP</code> with the IP address given by your provider.
              The password it asks for is the one of the server, and stays
              invisible while you type:
              <Command>{`scp ${zipName}.zip root@SERVER_IP:`}</Command>
            </li>
            <li>
              Connect to the server and install Docker:
              <Command>
                {
                  "ssh root@SERVER_IP\napt update && apt install -y unzip curl\ncurl -fsSL https://get.docker.com | sh"
                }
              </Command>
            </li>
            <li>
              Extract the bot and answer the questions:
              <Command>
                {`unzip ${zipName}.zip && cd ${zipName}\ndocker run -it --rm -v "$PWD":/bot -w /bot ${runtime.image} ${runtime.run} launch/start.mjs --setup`}
              </Command>
            </li>
            <li>
              Start it. It restarts by itself after a crash or a reboot.
              <Command>
                {"docker compose up -d --build\ndocker compose logs -f"}
              </Command>
            </li>
          </List>
        </>
      ),
    },
    {
      id: "other",
      label: "Other",
      content: (
        <>
          <p>
            Your bot is a standard Docker project, so it runs on Fly.io, Google
            Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it
            four things:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              A build from the <code>Dockerfile</code> at the root of the
              project.
            </li>
            <li>
              A program that always runs: a "worker" or "background" service,
              one instance, without port, domain or sleep mode.
            </li>
            <li>
              The environment variables of the <code>.env</code> file, with{" "}
              <code>BOT_MODE=production</code>.
            </li>
            <li>
              {server
                ? `A ${serverName} database, set with the DB_ variables.`
                : "A persistent disk mounted on /app/data, for the data of the bot."}
            </li>
          </ul>
          <p>
            Hosts made for websites, such as Vercel or Netlify, cannot keep a
            bot connected.
          </p>
        </>
      ),
    },
  ]

  const steps = [
    {
      id: "discord",
      title: "Create the bot on Discord",
      content: (
        <>
          <List>
            <li>
              Open the <A href={PORTAL}>Discord developer portal</A> and click{" "}
              <B>New Application</B>. Its name is the name of your bot.
            </li>
            <li>
              Open the <B>Bot</B> page, click <B>Reset Token</B> then{" "}
              <B>Copy</B>. Keep it for the next step.
            </li>
            {info.intents.length > 0 && (
              <li>
                On the same page, turn on{" "}
                {info.intents.map(({ label }, index) => (
                  <span key={label}>
                    {index > 0 && ", "}
                    <B>{label}</B>
                  </span>
                ))}{" "}
                and save.
              </li>
            )}
          </List>
          <Alert>
            <AlertDescription>
              The token is the password of your bot. Never publish it nor send
              it to anyone: we never ask for it on this site.
            </AlertDescription>
          </Alert>
        </>
      ),
    },
    {
      id: "start",
      title: "Start it on your computer",
      content: (
        <>
          {download}
          <Choices
            items={[
              {
                id: "windows",
                label: "Windows",
                content: (
                  <List>
                    {needs}
                    <li>
                      Right-click the zip and choose <B>Extract All</B>.
                    </li>
                    <li>
                      In the extracted folder, double-click <B>start.bat</B>. If
                      Windows shows a warning, click <B>More info</B> then{" "}
                      <B>Run anyway</B>.
                    </li>
                    {answers}
                  </List>
                ),
              },
              {
                id: "unix",
                label: "macOS and Linux",
                content: (
                  <List>
                    {needs}
                    <li>Double-click the zip to extract it.</li>
                    <li>
                      Open the <B>Terminal</B> app, type <code>sh</code> and a
                      space, drop the <B>start.sh</B> file in the window, then
                      press Enter.
                    </li>
                    {answers}
                  </List>
                ),
              },
            ]}
          />
          <p>
            When you read <code>ok i'm ready</code>, your bot is running. It
            stays online as long as this window is open.
          </p>
        </>
      ),
    },
    {
      id: "invite",
      title: "Invite it to your server",
      content: (
        <>
          <p>
            The window from step 2 shows an invitation link. You can also build
            it here with the <B>Application ID</B>, on the{" "}
            <B>General Information</B> page of the portal.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="application-id">Application ID</Label>
              <Input
                id="application-id"
                inputMode="numeric"
                placeholder="123456789012345678"
                value={applicationId}
                onChange={(event) =>
                  save({
                    applicationId: event.target.value.replace(/\D/g, ""),
                  })
                }
              />
            </div>
            {validId ? (
              <Button asChild className="gap-2">
                <a
                  href={inviteUrl(applicationId, info.permissions)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Invite the bot <ExternalLink className="size-4" />
                </a>
              </Button>
            ) : (
              <Button disabled>Invite the bot</Button>
            )}
          </div>
          <p>
            Choose a server where you have the <B>Manage Server</B> permission.
            {info.permissions === "8" &&
              " The bot asks for the Administrator permission: you can untick it and give it a narrower role."}
          </p>
        </>
      ),
    },
    {
      id: "try",
      title: "Try it",
      content: (
        <>
          <p>In a channel of your server, type:</p>
          <ul className="space-y-2">
            {[
              ...info.commands,
              { name: "help", description: "List the commands", slash: true },
            ].map(({ name, description, slash }) => (
              <li key={`${slash}${name}`}>
                <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">
                  {slash ? "/" : prefix}
                  {name}
                </code>{" "}
                {description}
              </li>
            ))}
          </ul>
          <p>
            Something is missing or wrong? Describe it on{" "}
            <Link
              href={`/app/bots/${botId}`}
              className="font-medium text-foreground underline underline-offset-4"
            >
              the page of your bot
            </Link>
            .
          </p>
        </>
      ),
    },
    {
      id: "host",
      title: "Keep it online day and night",
      content: (
        <>
          <p>
            Your computer has to stay on for the bot to answer. A host runs it
            for you: pick one, their prices are theirs and may change.
          </p>
          {info.database === "mysql2" && (
            <p>
              Your bot uses a MySQL database. A VPS is the simplest choice: the
              database starts with the bot, nothing to set up.
            </p>
          )}
          <Choices
            items={
              info.database === "mysql2"
                ? hosts.filter(({ id }) => id === "vps" || id === "other")
                : hosts
            }
          />
          <Alert>
            <AlertDescription>
              Close the window from step 2 once the hosted bot is online,
              otherwise it answers twice.
            </AlertDescription>
          </Alert>
        </>
      ),
    },
    {
      id: "update",
      title: "Update it later",
      content: (
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <B>On your computer or server:</B> download the new zip, extract it
            in a new folder, then copy the <code>.env</code> file and the{" "}
            <code>data</code> folder of the old one in it before starting.
          </li>
          <li>
            <B>On a host connected to GitHub:</B> push to GitHub again, the host
            updates the bot by itself.
          </li>
        </ul>
      ),
    },
  ]

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {steps.filter((step) => done.includes(step.id)).length} of{" "}
        {steps.length} steps done, saved in this browser
      </p>
      <ol className="space-y-4">
        {steps.map((step, index) => {
          const checked = done.includes(step.id)

          return (
            <li key={step.id} className="rounded-2xl border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    checked ? "bg-primary text-primary-foreground" : "bg-muted",
                  )}
                >
                  {checked ? <Check className="size-4" /> : index + 1}
                </span>
                <h2 className="min-w-0 flex-1 text-lg font-semibold">
                  {step.title}
                </h2>
                <Button
                  variant={checked ? "ghost" : "outline"}
                  size="sm"
                  aria-label={`${checked ? "Reopen" : "Mark as done"}: ${step.title}`}
                  onClick={(event) => {
                    const next = checked
                      ? done.filter((id) => id !== step.id)
                      : [...done, step.id]
                    save({ done: next })
                    if (checked) return
                    celebrate(
                      steps.every(({ id }) => next.includes(id))
                        ? null
                        : event.currentTarget,
                    )
                  }}
                >
                  {checked ? "Reopen" : "Done"}
                </Button>
              </div>
              {!checked && (
                <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground [&_code]:break-words [&_code]:text-foreground">
                  {step.content}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <section className="text-sm">
        <h2 className="mb-2 text-lg font-semibold">If something goes wrong</h2>
        <Question title="The window says that the token is refused">
          The token changes each time you click Reset Token. Reset it once more,
          copy it at once and paste it in the window.
        </Question>
        <Question title='I read "Used disallowed intents"'>
          Turn on the intents of step 1 on the Bot page of the portal, save,
          then start the bot again.
        </Question>
        <Question title="The slash commands do not appear">
          Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If
          they are still missing, invite the bot again with the link of step 3.
        </Question>
        <Question title="I do not see the .env file">
          Files starting with a dot are hidden. On macOS press Cmd+Shift+. in
          the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.
        </Question>
        <Question title="Another error, or I am stuck">
          Copy the last lines of the window, without the token, and ask on{" "}
          <A href={links.discord}>our Discord server</A>.
        </Question>
      </section>
    </>
  )
}
