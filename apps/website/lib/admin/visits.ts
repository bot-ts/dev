import { dayOf } from "@/lib/admin/month"
import type { PrismaClient } from "@/lib/generated/prisma/client"

export const DIRECT = "direct"
const OTHER = "other"
/** Anyone can send a made up source: it must not fill the database */
const MAX_SOURCES = 100

const robots =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget/i

export const isRobot = (request: Request) =>
  robots.test(request.headers.get("user-agent") || "bot")

export interface Visit {
  path: string
  /** Set on the first page of a visit: where it comes from, "" when unknown */
  source?: string
}

const isHost = (value: string) =>
  value.length <= 100 && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value)

export async function recordVisit(
  db: PrismaClient,
  { path, source }: Visit,
  now = new Date(),
) {
  const day = dayOf(now)
  const add = (kind: string, name: string) =>
    db.siteStat.upsert({
      where: { day_kind_name: { day, kind, name } },
      create: { day, kind, name, count: 1 },
      update: { count: { increment: 1 } },
    })

  await add("page", path)

  if (source === undefined) return

  const host = source.toLowerCase().replace(/^www\./, "")
  if (!host) {
    await add("source", DIRECT)
    return
  }

  const known =
    isHost(host) &&
    ((await db.siteStat.count({ where: { day, kind: "source", name: host } })) >
      0 ||
      (await db.siteStat.count({ where: { day, kind: "source" } })) <
        MAX_SOURCES)

  await add("source", known ? host : OTHER)
}
