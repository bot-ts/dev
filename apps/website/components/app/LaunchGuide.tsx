"use client"

import { Check, Copy, Download, ExternalLink } from "lucide-react"
import Link from "next/link"
import { type ReactNode, useEffect, useState } from "react"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { parseInline } from "@/lib/assistant/markdown"
import { celebrate } from "@/lib/confetti"
import { inviteUrl, type LaunchInfo } from "@/lib/launch/info"
import { links } from "@/lib/site"
import { cn } from "@/lib/utils"

const reference = (name: string, source: string) => `${name}=\${{${source}}}`

const PORTAL = "https://discord.com/developers/applications"

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
    {children}
  </a>
)

const B = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-foreground">{children}</strong>
)

const linkClass = "font-medium text-foreground underline underline-offset-4"

/** Renders a translated sentence: `code`, **strong** and [links](url) */
const Rich = ({ children }: { children: string }) =>
  children.split(/(\[[^\]]+\]\([^)\s]+\))/).map((chunk, position) => {
    const id = `${position}link`
    const link = /^\[([^\]]+)\]\(((?:https:\/\/|\/)[^)\s]+)\)$/.exec(chunk)

    if (link) {
      const [, label, href] = link
      return href.startsWith("/") ? (
        <Link key={id} href={href} className={linkClass}>
          {label}
        </Link>
      ) : (
        <A key={id} href={href}>
          {label}
        </A>
      )
    }

    return parseInline(chunk).map((part, index) => {
      const key = `${position}-${index}${part.type}`
      if (part.type === "code") return <code key={key}>{part.text}</code>
      if (part.type === "strong") return <B key={key}>{part.text}</B>
      return part.text
    })
  })

const List = ({ children }: { children: ReactNode }) => (
  <ol className="list-decimal space-y-2 pl-5 marker:text-muted-foreground">
    {children}
  </ol>
)

function Command({ children }: { children: string }) {
  const t = useTranslate()
  const [copied, setCopied] = useState(false)

  return (
    <div className="my-2 flex items-start gap-2 rounded-lg bg-muted py-1 pl-3 pr-1 text-foreground">
      <pre className="min-w-0 flex-1 whitespace-pre-wrap py-2 font-mono text-[13px] [overflow-wrap:anywhere]">
        {children}
      </pre>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("Copy")}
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
  const t = useTranslate()
  const [{ done, applicationId }, save] = useSaved(botId)
  const validId = /^\d{17,20}$/.test(applicationId)
  const server = info.database === "pg" || info.database === "mysql2"
  const serverName = info.database === "pg" ? "PostgreSQL" : "MySQL"

  const download = (
    <Button asChild variant="outline" className="gap-2">
      <a href={`/app/api/bots/${botId}/zip`} download>
        <Download className="size-4" /> {t("Download zip")}
      </a>
    </Button>
  )

  const needs = (
    <>
      <li>
        <Rich>
          {t("Install [{label}]({url}), with the default choices.", {
            label: runtime.label,
            url: runtime.url,
          })}
        </Rich>
      </li>
      {server && (
        <li>
          <Rich>
            {t(
              "Install and open [Docker Desktop]({url}): it runs the {serverName} database of your bot.",
              {
                url: "https://www.docker.com/products/docker-desktop/",
                serverName,
              },
            )}
          </Rich>
        </li>
      )}
    </>
  )

  const answers = (
    <li>
      <Rich>
        {t(
          "Paste your token when the window asks for it. It is written in the `.env` file of the folder and never sent to us. The rest is configured for you.",
        )}
      </Rich>
    </li>
  )

  const github = (
    <li>
      <Rich>
        {repo
          ? t(
              "Your code is on GitHub: **{repo}**. Push it again after each modification.",
              { repo },
            )
          : t(
              "On [the page of your bot]({url}), use **Push to GitHub**. A private repository is fine.",
              { url: `/app/bots/${botId}` },
            )}
      </Rich>
    </li>
  )

  const hosts = [
    {
      id: "railway",
      label: "Railway",
      content: (
        <>
          <p>
            <Rich>
              {t(
                "The simplest one. Trial with $5 of credit for 30 days, then [from $5 a month]({url}).",
                { url: "https://railway.com/pricing" },
              )}
            </Rich>
          </p>
          <List>
            {github}
            <li>
              <Rich>
                {t(
                  "On [Railway]({url}), choose **GitHub repo**, then your repository and **Add variables**. The Dockerfile of the bot is detected.",
                  { url: "https://railway.com/new" },
                )}
              </Rich>
            </li>
            <li>
              <Rich>
                {t(
                  "In **Variables**, open the **RAW Editor** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.",
                )}
              </Rich>
            </li>
            {server ? (
              <li>
                <Rich>
                  {t(
                    "Add a {serverName} database to the project, then these variables to the bot:",
                    { serverName },
                  )}
                </Rich>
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
                <Rich>
                  {t(
                    "Right-click the empty area around your bot, choose **Volume** (the storage of your data), attach it to the bot with the mount path `/app/data`. Without it, the data is lost at each update.",
                  )}
                </Rich>
              </li>
            )}
            <li>
              <Rich>
                {t(
                  "Click **Deploy**, then open the logs: `ok i'm ready` means that your bot is online.",
                )}
              </Rich>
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
            <Rich>
              {t(
                "[From about $7 a month]({url}). The free instances do not support bots.",
                { url: "https://render.com/pricing" },
              )}
            </Rich>
          </p>
          <List>
            {github}
            <li>
              <Rich>
                {t(
                  "On [Render]({url}), click **New**, choose **Background Worker** and connect your repository. The language is **Docker**.",
                  { url: "https://dashboard.render.com" },
                )}
              </Rich>
            </li>
            <li>
              <Rich>
                {t(
                  "In the environment variables, choose **Import from .env** and copy the whole content of the `.env` file from the folder of step 2, then change `BOT_MODE` to `production`.",
                )}
              </Rich>
            </li>
            {server ? (
              <li>
                <Rich>
                  {t(
                    "Create a {serverName} database and copy its host, port, user, password and name in `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_DATABASE`.",
                    { serverName },
                  )}
                </Rich>
              </li>
            ) : (
              <li>
                <Rich>
                  {t(
                    "In **Advanced**, add a disk with the mount path `/app/data`: 1 GB is enough. Without it, the data is lost at each update.",
                  )}
                </Rich>
              </li>
            )}
            <li>
              <Rich>
                {t(
                  "Click **Deploy**, then look for `ok i'm ready` in the logs.",
                )}
              </Rich>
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
            <Rich>
              {t(
                "A small Linux server (VPS) from Hetzner, OVHcloud or another provider costs about 5 € a month and can run several bots. Choose Ubuntu, 2 GB of memory or more.",
              )}
            </Rich>
          </p>
          <List>
            <li>
              <Rich>
                {t(
                  "On your computer, open a terminal in the folder of the zip (Windows: right-click an empty area of the folder, then **Open in Terminal**). Send the zip, replacing `SERVER_IP` with the IP address given by your provider. The password it asks for is the one of the server, and stays invisible while you type:",
                )}
              </Rich>
              <Command>{`scp ${zipName}.zip root@SERVER_IP:`}</Command>
            </li>
            <li>
              {t("Connect to the server and install Docker:")}
              <Command>
                {
                  "ssh root@SERVER_IP\napt update && apt install -y unzip curl\ncurl -fsSL https://get.docker.com | sh"
                }
              </Command>
            </li>
            <li>
              {t("Extract the bot and answer the questions:")}
              <Command>
                {`unzip ${zipName}.zip && cd ${zipName}\ndocker run -it --rm -v "$PWD":/bot -w /bot ${runtime.image} ${runtime.run} launch/start.mjs --setup`}
              </Command>
            </li>
            <li>
              {t("Start it. It restarts by itself after a crash or a reboot.")}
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
      label: t("Other"),
      content: (
        <>
          <p>
            <Rich>
              {t(
                "Your bot is a standard Docker project, so it runs on Fly.io, Google Cloud, AWS, Azure, a NAS or a Raspberry Pi. Any host has to give it four things:",
              )}
            </Rich>
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <Rich>
                {t("A build from the `Dockerfile` at the root of the project.")}
              </Rich>
            </li>
            <li>
              <Rich>
                {t(
                  'A program that always runs: a "worker" or "background" service, one instance, without port, domain or sleep mode.',
                )}
              </Rich>
            </li>
            <li>
              <Rich>
                {t(
                  "The environment variables of the `.env` file, with `BOT_MODE=production`.",
                )}
              </Rich>
            </li>
            <li>
              {server
                ? t("A {serverName} database, set with the DB_ variables.", {
                    serverName,
                  })
                : t(
                    "A persistent disk mounted on /app/data, for the data of the bot.",
                  )}
            </li>
          </ul>
          <p>
            <Rich>
              {t(
                "Hosts made for websites, such as Vercel or Netlify, cannot keep a bot connected.",
              )}
            </Rich>
          </p>
        </>
      ),
    },
  ]

  const steps = [
    {
      id: "discord",
      title: t("Create the bot on Discord"),
      content: (
        <>
          <List>
            <li>
              <Rich>
                {t(
                  "Open the [Discord developer portal]({url}) and click **New Application**. Its name is the name of your bot.",
                  { url: PORTAL },
                )}
              </Rich>
            </li>
            <li>
              <Rich>
                {t(
                  "Open the **Bot** page, click **Reset Token** then **Copy**. Keep it for the next step.",
                )}
              </Rich>
            </li>
            {info.intents.length > 0 && (
              <li>
                <Rich>
                  {t("On the same page, turn on {intents} and save.", {
                    intents: info.intents
                      .map(({ label }) => `**${label}**`)
                      .join(", "),
                  })}
                </Rich>
              </li>
            )}
          </List>
          <Alert>
            <AlertDescription>
              {t(
                "The token is the password of your bot. Never publish it nor send it to anyone: we never ask for it on this site.",
              )}
            </AlertDescription>
          </Alert>
        </>
      ),
    },
    {
      id: "start",
      title: t("Start it on your computer"),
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
                      <Rich>
                        {t("Right-click the zip and choose **Extract All**.")}
                      </Rich>
                    </li>
                    <li>
                      <Rich>
                        {t(
                          "In the extracted folder, double-click **start.bat**. If Windows shows a warning, click **More info** then **Run anyway**.",
                        )}
                      </Rich>
                    </li>
                    {answers}
                  </List>
                ),
              },
              {
                id: "unix",
                label: t("macOS and Linux"),
                content: (
                  <List>
                    {needs}
                    <li>{t("Double-click the zip to extract it.")}</li>
                    <li>
                      <Rich>
                        {t(
                          "Open the **Terminal** app, type `sh` and a space, drop the **start.sh** file in the window, then press Enter.",
                        )}
                      </Rich>
                    </li>
                    {answers}
                  </List>
                ),
              },
            ]}
          />
          <p>
            <Rich>
              {t(
                "When you read `ok i'm ready`, your bot is running. It stays online as long as this window is open.",
              )}
            </Rich>
          </p>
        </>
      ),
    },
    {
      id: "invite",
      title: t("Invite it to your server"),
      content: (
        <>
          <p>
            <Rich>
              {t(
                "The window from step 2 shows an invitation link. You can also build it here with the **Application ID**, on the **General Information** page of the portal.",
              )}
            </Rich>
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
                  {t("Invite the bot")} <ExternalLink className="size-4" />
                </a>
              </Button>
            ) : (
              <Button disabled>{t("Invite the bot")}</Button>
            )}
          </div>
          <p>
            <Rich>
              {t(
                "Choose a server where you have the **Manage Server** permission.",
              ) +
                (info.permissions === "8"
                  ? ` ${t("The bot asks for the Administrator permission: you can untick it and give it a narrower role.")}`
                  : "")}
            </Rich>
          </p>
        </>
      ),
    },
    {
      id: "try",
      title: t("Try it"),
      content: (
        <>
          <p>{t("In a channel of your server, type:")}</p>
          <ul className="space-y-2">
            {[
              ...info.commands,
              {
                name: "help",
                description: t("List the commands"),
                slash: true,
              },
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
            <Rich>
              {t(
                "Something is missing or wrong? Describe it on [the page of your bot]({url}).",
                { url: `/app/bots/${botId}` },
              )}
            </Rich>
          </p>
        </>
      ),
    },
    {
      id: "host",
      title: t("Keep it online day and night"),
      content: (
        <>
          <p>
            <Rich>
              {t(
                "Your computer has to stay on for the bot to answer. A host runs it for you: pick one, their prices are theirs and may change.",
              )}
            </Rich>
          </p>
          {info.database === "mysql2" && (
            <p>
              {t(
                "Your bot uses a MySQL database. A VPS is the simplest choice: the database starts with the bot, nothing to set up.",
              )}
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
              {t(
                "Close the window from step 2 once the hosted bot is online, otherwise it answers twice.",
              )}
            </AlertDescription>
          </Alert>
        </>
      ),
    },
    {
      id: "update",
      title: t("Update it later"),
      content: (
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Rich>
              {t(
                "**On your computer or server:** download the new zip, extract it in a new folder, then copy the `.env` file and the `data` folder of the old one in it before starting.",
              )}
            </Rich>
          </li>
          <li>
            <Rich>
              {t(
                "**On a host connected to GitHub:** push to GitHub again, the host updates the bot by itself.",
              )}
            </Rich>
          </li>
        </ul>
      ),
    },
  ]

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t("{count} of {total} steps done, saved in this browser", {
          count: steps.filter((step) => done.includes(step.id)).length,
          total: steps.length,
        })}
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
                  aria-label={t(
                    checked ? "Reopen: {title}" : "Mark as done: {title}",
                    { title: step.title },
                  )}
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
                  {checked ? t("Reopen") : t("Done")}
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
        <h2 className="mb-2 text-lg font-semibold">
          {t("If something goes wrong")}
        </h2>
        <Question title={t("The window says that the token is refused")}>
          {t(
            "The token changes each time you click Reset Token. Reset it once more, copy it at once and paste it in the window.",
          )}
        </Question>
        <Question title={t('I read "Used disallowed intents"')}>
          {t(
            "Turn on the intents of step 1 on the Bot page of the portal, save, then start the bot again.",
          )}
        </Question>
        <Question title={t("The slash commands do not appear")}>
          {t(
            "Wait a minute and restart Discord with Ctrl+R, or Cmd+R on macOS. If they are still missing, invite the bot again with the link of step 3.",
          )}
        </Question>
        <Question title={t("I do not see the .env file")}>
          {t(
            "Files starting with a dot are hidden. On macOS press Cmd+Shift+. in the Finder, on Linux press Ctrl+H. On Windows, open it with Notepad.",
          )}
        </Question>
        <Question title={t("Another error, or I am stuck")}>
          <Rich>
            {t(
              "Copy the last lines of the window, without the token, and ask on [our Discord server]({url}).",
              { url: links.discord },
            )}
          </Rich>
        </Question>
      </section>
    </>
  )
}
