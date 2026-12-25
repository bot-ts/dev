import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { LaunchGuide } from "@/components/app/LaunchGuide"
import { getTranslate } from "@/lib/i18n/server"
import { launchInfo } from "@/lib/launch/info"
import { RUNTIMES } from "@/lib/launch/kit"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Launch your bot") }
}

export default async function LaunchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const t = await getTranslate()
  const user = await requireUser(`/app/bots/${encodeURIComponent(id)}/launch`)
  const bot = await prisma.bot.findFirst({
    where: { id, userId: user.id },
    include: { files: { select: { path: true, content: true } } },
  })

  if (!bot?.files.length) notFound()

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link
          href={`/app/bots/${bot.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {bot.name}
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("Launch your bot")}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {t(
            "From the zip to a bot online on your server. No code to write: allow about 15 minutes for the first three steps.",
          )}
        </p>
      </div>
      <LaunchGuide
        botId={bot.id}
        zipName={bot.name.replace(/[^\w.-]/g, "-")}
        prefix={bot.prefix}
        repo={bot.githubRepo}
        runtime={RUNTIMES[bot.runtime] ?? RUNTIMES.node}
        info={launchInfo(bot.files)}
      />
    </div>
  )
}
