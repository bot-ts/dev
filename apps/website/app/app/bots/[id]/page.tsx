import { Download } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CodeViewer } from "@/components/app/CodeViewer"
import { DeleteBot } from "@/components/app/DeleteBot"
import { FileTree } from "@/components/app/FileTree"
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
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">{bot.name}</h1>
          <Badge variant="outline">{bot.runtime}</Badge>
          <Badge variant="outline">{bot.packageManager}</Badge>
          {bot.database && <Badge variant="outline">{bot.database}</Badge>}
        </div>
        <p className="mt-1 text-muted-foreground">{bot.description}</p>
      </div>

      {error === "busy" && (
        <Alert variant="destructive">
          <AlertDescription>
            Wait for the running modification before deleting this bot.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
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
              <div className="grid gap-4 md:grid-cols-[14rem_minmax(0,1fr)]">
                <div className="max-h-[75svh] overflow-auto rounded-lg border p-2">
                  <FileTree
                    paths={paths}
                    selected={selected.path}
                    href={(path) =>
                      `/app/bots/${bot.id}?file=${encodeURIComponent(path)}`
                    }
                  />
                </div>
                <div className="min-w-0">
                  <p className="mb-2 truncate font-mono text-sm text-muted-foreground">
                    {selected.path}
                  </p>
                  <CodeViewer path={selected.path} content={selected.content} />
                </div>
              </div>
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
                <CardTitle className="text-base">Get the code</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button asChild className="w-full gap-2">
                  <a href={`/app/api/bots/${bot.id}/zip`} download>
                    <Download className="size-4" /> Download zip
                  </a>
                </Button>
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
                    <li key={revision.id} className="border-l-2 pl-3">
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
