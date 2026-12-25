import { Download, Rocket } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CodeViewer } from "@/components/app/CodeViewer"
import { DeleteBot } from "@/components/app/DeleteBot"
import { FileBrowser } from "@/components/app/FileBrowser"
import { GitHubPush } from "@/components/app/GitHubPush"
import { ModifyForm } from "@/components/app/ModifyForm"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { priceLabel } from "@/lib/billing/labels"
import { getQuota } from "@/lib/billing/quota"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Bot" }

/** Template internals, noise in the file tree */
const isHidden = (path: string) =>
  /^(templates|scripts|\.claude|\.cursor)\//.test(path)

export default async function BotPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ file?: string; error?: string }>
}) {
  const { id } = await params
  const { file, error } = await searchParams
  const user = await requireUser(`/app/bots/${encodeURIComponent(id)}`)
  const bot = await prisma.bot.findFirst({
    where: { id, userId: user.id },
    include: {
      files: { orderBy: { path: "asc" } },
      revisions: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  })

  if (!bot) notFound()

  const [quota, github] = await Promise.all([
    getQuota(prisma, user.id, bot.id),
    prisma.account.findFirst({
      where: { userId: user.id, provider: "github" },
      select: { access_token: true },
    }),
  ])

  const visible = bot.files.filter((item) => !isHidden(item.path))
  const paths = visible.map((item) => item.path)
  const selected =
    visible.find((item) => item.path === file) ??
    visible.find((item) =>
      bot.revisions[0]?.filesChanged.includes(item.path),
    ) ??
    visible.find((item) => item.path === "src/config.ts") ??
    visible[0]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">
            {bot.name}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {bot.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="secondary">{bot.runtime}</Badge>
            <Badge variant="secondary">{bot.packageManager}</Badge>
            {bot.database && <Badge variant="secondary">{bot.database}</Badge>}
          </div>
        </div>
        {selected && (
          <div className="grid shrink-0 gap-3 sm:flex">
            <Button asChild size="lg" variant="outline" className="gap-2">
              <a href={`/app/api/bots/${bot.id}/zip`} download>
                <Download className="size-4" /> Download zip
              </a>
            </Button>
            <Button asChild size="lg" className="gap-2">
              <Link href={`/app/bots/${bot.id}/launch`}>
                <Rocket className="size-4" /> Launch your bot
              </Link>
            </Button>
          </div>
        )}
      </div>

      {error === "busy" && (
        <Alert variant="destructive">
          <AlertDescription>
            Wait for the running modification before deleting this bot.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          {selected ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Modify with a prompt
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ModifyForm
                    botId={bot.id}
                    price={priceLabel(quota, "modify")}
                  />
                </CardContent>
              </Card>
              <FileBrowser
                botId={bot.id}
                paths={paths}
                selected={selected.path}
              >
                <CodeViewer path={selected.path} content={selected.content} />
              </FileBrowser>
            </>
          ) : (
            <Alert>
              <AlertDescription>
                This bot has no files yet. Send your first modification from its
                local dashboard.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <aside className="space-y-6">
          {selected && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Push to GitHub</CardTitle>
              </CardHeader>
              <CardContent>
                <GitHubPush
                  botId={bot.id}
                  linked={Boolean(github?.access_token)}
                  repo={bot.githubRepo}
                  defaultName={bot.name}
                />
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">History</CardTitle>
            </CardHeader>
            <CardContent>
              {bot.revisions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No revision.</p>
              ) : (
                <ol className="space-y-3 text-sm">
                  {bot.revisions.map((revision) => (
                    <li
                      key={revision.id}
                      className="border-b pb-3 last:border-0 last:pb-0"
                    >
                      <p>{revision.summary}</p>
                      <p className="text-xs text-muted-foreground">
                        {revision.createdAt
                          .toISOString()
                          .slice(0, 16)
                          .replace("T", " ")}{" "}
                        UTC · {revision.filesChanged.length}{" "}
                        {revision.filesChanged.length === 1 ? "file" : "files"}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
          <DeleteBot botId={bot.id} name={bot.name} />
        </aside>
      </div>
    </div>
  )
}
