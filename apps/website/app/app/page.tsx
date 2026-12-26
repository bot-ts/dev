import type { Metadata } from "next"
import Link from "next/link"
import { NewBotForm } from "@/components/app/NewBotForm"
import { LegalConsent } from "@/components/site/LegalConsent"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { priceLabel } from "@/lib/billing/labels"
import { getQuota } from "@/lib/billing/quota"
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Bots") }
}

export default async function BotsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { prompt } = await searchParams
  const t = await getTranslate()
  const locale = await getLocale()
  const user = await requireUser()
  const [bots, pending, quota] = await Promise.all([
    prisma.bot.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.job.findMany({
      where: {
        userId: user.id,
        OR: [
          { status: { in: ["awaiting_payment", "queued", "running"] } },
          { status: "failed", type: "create", paidAt: { not: null } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    getQuota(prisma, user.id),
  ])

  return (
    <div className="space-y-14">
      <section aria-labelledby="new-bot">
        <h1
          id="new-bot"
          className="mb-6 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
        >
          {t("What should your bot do?")}
        </h1>
        <NewBotForm
          price={priceLabel(t, quota, "create")}
          initialPrompt={typeof prompt === "string" ? prompt : undefined}
        />
        <div className="mt-4">
          <LegalConsent locale={locale} />
        </div>
      </section>

      {pending.length > 0 && (
        <section aria-labelledby="pending">
          <h2 id="pending" className="mb-4 text-xl font-bold">
            {t("In progress")}
          </h2>
          <ul className="divide-y overflow-hidden rounded-2xl border">
            {pending.map((job) => (
              <li key={job.id}>
                <Link
                  href={`/app/jobs/${job.id}`}
                  className="flex items-center gap-3 p-4 hover:bg-accent"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {job.prompt}
                  </span>
                  <Badge variant="secondary">
                    {t.dynamic(job.status.replace("_", " "))}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="bots">
        <h2 id="bots" className="mb-4 text-xl font-bold">
          {t("Your bots")}
        </h2>
        {bots.length === 0 ? (
          <p className="rounded-2xl border border-dashed px-5 py-10 text-center text-muted-foreground">
            {t("No bot yet, describe your first one above.")}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <li key={bot.id}>
                <Link href={`/app/bots/${bot.id}`} className="block h-full">
                  <Card className="h-full transition-colors hover:border-primary">
                    <CardHeader>
                      <CardTitle className="truncate">{bot.name}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {t.dynamic(bot.description)}
                      </CardDescription>
                      <div className="flex gap-2 pt-2">
                        <Badge variant="secondary">{bot.runtime}</Badge>
                        {bot.database && (
                          <Badge variant="secondary">{bot.database}</Badge>
                        )}
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
