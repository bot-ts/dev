import { countByDay, dayOf, type Month } from "@/lib/admin/month"
import type { Prisma, PrismaClient } from "@/lib/generated/prisma/client"
import { JOB_TIMEOUT } from "@/lib/jobs/view"

const DAY = 86_400_000
const QUEUE_DELAY = 5 * 60_000
const RECENT = 20

/** Postgres itself refuses any write made by the callback */
export const readOnly = <T>(
  db: PrismaClient,
  read: (tx: Prisma.TransactionClient) => Promise<T>,
) =>
  db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SET TRANSACTION READ ONLY`
      return read(tx)
    },
    { timeout: 20_000 },
  )

const user = { select: { name: true } }

async function readTables(tx: Prisma.TransactionClient) {
  const counts: Record<string, () => Promise<number>> = {
    User: () => tx.user.count(),
    Account: () => tx.account.count(),
    Session: () => tx.session.count(),
    Bot: () => tx.bot.count(),
    BotFile: () => tx.botFile.count(),
    BotRevision: () => tx.botRevision.count(),
    Job: () => tx.job.count(),
    Subscription: () => tx.subscription.count(),
    Payment: () => tx.payment.count(),
    Withdrawal: () => tx.withdrawal.count(),
    StripeEvent: () => tx.stripeEvent.count(),
    OAuthToken: () => tx.oAuthToken.count(),
    AssistantUsage: () => tx.assistantUsage.count(),
    SiteStat: () => tx.siteStat.count(),
  }
  const sizes = await tx.$queryRaw<{ name: string; bytes: number }[]>`
    SELECT relname::text AS name, pg_total_relation_size(oid)::float8 AS bytes
    FROM pg_class
    WHERE relkind = 'r' AND relnamespace = current_schema()::regnamespace`
  const bytesOf = new Map(sizes.map(({ name, bytes }) => [name, bytes]))
  const tables: { name: string; rows: number; bytes: number }[] = []

  for (const [name, count] of Object.entries(counts)) {
    tables.push({ name, rows: await count(), bytes: bytesOf.get(name) ?? 0 })
  }

  return tables
}

async function readHealth(tx: Prisma.TransactionClient, now: number) {
  const yesterday = new Date(now - DAY)

  return {
    waiting: await tx.job.count({
      where: {
        status: "queued",
        updatedAt: { lt: new Date(now - QUEUE_DELAY) },
      },
    }),
    stuck: await tx.job.count({
      where: {
        status: "running",
        startedAt: { lt: new Date(now - JOB_TIMEOUT) },
      },
    }),
    done: await tx.job.count({
      where: { status: "done", finishedAt: { gte: yesterday } },
    }),
    // a job never paid also ends as failed
    failed: await tx.job.count({
      where: {
        status: "failed",
        startedAt: { not: null },
        finishedAt: { gte: yesterday },
      },
    }),
    refundsDue: await tx.withdrawal.count({
      where: { amount: { gt: 0 }, payment: { refundedAt: null } },
    }),
    unconfirmed: await tx.payment.count({
      where: { consentAt: { not: null }, confirmedAt: null },
    }),
    lastStripeEvent:
      (await tx.stripeEvent.findFirst({ orderBy: { createdAt: "desc" } }))
        ?.createdAt ?? null,
    questions:
      (
        await tx.assistantUsage.findUnique({
          where: {
            day_visitor: {
              day: new Date(now).toISOString().slice(0, 10),
              visitor: "*",
            },
          },
        })
      )?.count ?? 0,
  }
}

const median = (values: number[]) =>
  values.sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? null

async function readActivity(tx: Prisma.TransactionClient, month: Month) {
  const within = { gte: month.start, lt: month.end }
  const users = await tx.user.findMany({
    where: { createdAt: within },
    select: { createdAt: true },
  })
  const jobs = await tx.job.findMany({
    where: { createdAt: within, startedAt: { not: null } },
    select: {
      type: true,
      status: true,
      createdAt: true,
      startedAt: true,
      finishedAt: true,
      inputTokens: true,
      outputTokens: true,
    },
  })
  const done = jobs.filter(({ status }) => status === "done")

  return {
    signups: countByDay(
      month.days,
      users.map(({ createdAt }) => ({ day: dayOf(createdAt), value: 1 })),
    ),
    generations: countByDay(
      month.days,
      jobs.map(({ createdAt }) => ({ day: dayOf(createdAt), value: 1 })),
    ),
    created: done.filter(({ type }) => type === "create").length,
    modified: done.filter(({ type }) => type === "modify").length,
    failed: jobs.filter(({ status }) => status === "failed").length,
    duration: median(
      done.flatMap(({ startedAt, finishedAt }) =>
        startedAt && finishedAt
          ? [finishedAt.getTime() - startedAt.getTime()]
          : [],
      ),
    ),
    tokens: jobs.reduce(
      (total, job) => total + job.inputTokens + job.outputTokens,
      0,
    ),
  }
}

async function readAudience(tx: Prisma.TransactionClient, month: Month) {
  const stats = await tx.siteStat.findMany({
    where: { day: { gte: month.days[0], lte: month.days.at(-1) } },
  })
  const pages = stats.filter(({ kind }) => kind === "page")
  const sources = stats.filter(({ kind }) => kind === "source")
  const top = (rows: typeof stats) => {
    const totals = new Map<string, number>()
    for (const { name, count } of rows) {
      totals.set(name, (totals.get(name) ?? 0) + count)
    }
    return [...totals]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }

  return {
    views: countByDay(
      month.days,
      pages.map(({ day, count }) => ({ day, value: count })),
    ),
    visits: sources.reduce((total, { count }) => total + count, 0),
    pages: top(pages),
    sources: top(sources),
  }
}

/** Without the emails, the descriptions, the files nor any token */
async function readRecent(tx: Prisma.TransactionClient) {
  const latest = { orderBy: { createdAt: "desc" }, take: RECENT } as const

  return {
    users: await tx.user.findMany({
      ...latest,
      select: {
        id: true,
        name: true,
        createdAt: true,
        accounts: { select: { provider: true } },
        _count: { select: { bots: true, jobs: true, payments: true } },
      },
    }),
    bots: await tx.bot.findMany({
      ...latest,
      select: {
        id: true,
        name: true,
        runtime: true,
        database: true,
        createdAt: true,
        user,
        _count: { select: { files: true, revisions: true } },
      },
    }),
    jobs: await tx.job.findMany({
      ...latest,
      select: {
        id: true,
        type: true,
        status: true,
        billing: true,
        error: true,
        retries: true,
        inputTokens: true,
        outputTokens: true,
        startedAt: true,
        finishedAt: true,
        createdAt: true,
        user,
      },
    }),
    payments: await tx.payment.findMany({
      ...latest,
      select: {
        id: true,
        kind: true,
        amount: true,
        currency: true,
        refundedAt: true,
        refundedAmount: true,
        createdAt: true,
        user,
      },
    }),
  }
}

export const readReport = (db: PrismaClient, month: Month, now = Date.now()) =>
  readOnly(db, async (tx) => ({
    health: await readHealth(tx, now),
    activity: await readActivity(tx, month),
    audience: await readAudience(tx, month),
    tables: await readTables(tx),
    recent: await readRecent(tx),
  }))

export type Report = Awaited<ReturnType<typeof readReport>>
