import type { Metadata } from "next"
import Link from "next/link"
import { NewBotForm } from "@/components/app/NewBotForm"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { priceLabel } from "@/lib/billing/labels"
import { getQuota } from "@/lib/billing/quota"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Bots" }

export default async function BotsPage() {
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
    <div className="space-y-10">
      <section aria-labelledby="new-bot">
        <h1 id="new-bot" className="mb-4 text-2xl font-bold">
          New bot
        </h1>
        <Card>
          <CardContent className="pt-6">
            <NewBotForm price={priceLabel(quota, "create")} />
          </CardContent>
        </Card>
      </section>

      {pending.length > 0 && (
        <section aria-labelledby="pending">
          <h2 id="pending" className="mb-3 text-lg font-semibold">
            In progress
          </h2>
          <ul className="divide-y rounded-lg border">
            {pending.map((job) => (
              <li key={job.id}>
                <Link
                  href={`/app/jobs/${job.id}`}
                  className="flex items-center gap-3 p-3 hover:bg-accent"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {job.prompt}
                  </span>
                  <Badge variant="secondary">
                    {job.status.replace("_", " ")}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="bots">
        <h2 id="bots" className="mb-3 text-lg font-semibold">
          Your bots
        </h2>
        {bots.length === 0 ? (
          <p className="text-muted-foreground">
            No bot yet, describe your first one above.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <li key={bot.id}>
                <Link href={`/app/bots/${bot.id}`} className="block h-full">
                  <Card className="h-full transition-colors hover:bg-accent">
                    <CardHeader>
                      <CardTitle className="truncate text-base">
                        {bot.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {bot.description}
                      </CardDescription>
                      <div className="flex gap-2 pt-2">
                        <Badge variant="outline">{bot.runtime}</Badge>
                        {bot.database && (
                          <Badge variant="outline">{bot.database}</Badge>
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
