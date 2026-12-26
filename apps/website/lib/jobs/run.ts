import { type AiClient, AiError, type Usage } from "@/lib/ai/client"
import { describeAiFailure } from "@/lib/ai/gateway"
import type { Job, Prisma, PrismaClient } from "@/lib/generated/prisma/client"
import {
  generateBot,
  modifyBot,
  type Progress,
} from "@/lib/generation/pipeline"
import type {
  BotOptions,
  Database,
  PackageManager,
  Runtime,
} from "@/lib/generation/project"
import { canRetry, MAX_RETRIES } from "@/lib/jobs/view"

/** A little more than the maxDuration of the run route */
export const JOB_TIMEOUT = 15 * 60_000
const RETRIGGER_AFTER = 30_000
/** Several times the largest bots: above it, the request is made to waste */
const MAX_TOKENS = 3_000_000

export interface JobResult {
  summary: string
  warnings: string[]
  files?: { path: string; content: string }[]
  deleted?: string[]
}

/** Move a job from queued to running, at most one runner gets it */
export async function claimJob(db: PrismaClient, jobId: string) {
  return db.$transaction(async (tx) => {
    const job = await tx.job.findUnique({ where: { id: jobId } })

    if (job?.status !== "queued") return null

    if (job.botId) {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${job.botId}))`

      const running = await tx.job.count({
        where: {
          botId: job.botId,
          status: "running",
          startedAt: { gt: new Date(Date.now() - JOB_TIMEOUT) },
        },
      })

      // it stays queued and is started when the running one ends
      if (running) return null
    }

    const { count } = await tx.job.updateMany({
      where: { id: jobId, status: "queued" },
      data: { status: "running", startedAt: new Date(), error: null },
    })

    return count ? job : null
  })
}

/** Only a job still running can be completed, it may have been timed out */
async function complete(
  tx: Prisma.TransactionClient,
  jobId: string,
  botId: string,
  result: JobResult,
) {
  const { count } = await tx.job.updateMany({
    where: { id: jobId, status: "running" },
    data: {
      status: "done",
      botId,
      progress: { step: "done" },
      result: result as unknown as Prisma.InputJsonValue,
      finishedAt: new Date(),
    },
  })

  if (!count) throw new Error("The job is not running anymore")
}

async function runCreation(
  db: PrismaClient,
  job: Job,
  ai: AiClient,
  hooks: {
    onUsage: (usage: Usage) => unknown
    onProgress: (progress: Progress) => unknown
  },
) {
  const options = job.options as unknown as BotOptions
  const bot = await generateBot(
    { prompt: job.prompt, options },
    { ai, ...hooks },
  )

  await db.$transaction(async (tx) => {
    const created = await tx.bot.create({
      data: {
        userId: job.userId,
        name: bot.name,
        description: bot.description,
        prefix: bot.prefix,
        runtime: options.runtime,
        packageManager: options.packageManager,
        database: bot.database,
      },
    })

    await tx.botFile.createMany({
      data: bot.files.map((file) => ({ ...file, botId: created.id })),
    })
    await complete(tx, job.id, created.id, {
      summary: bot.summary,
      warnings: bot.warnings,
    })
    await tx.botRevision.create({
      data: {
        botId: created.id,
        jobId: job.id,
        summary: bot.summary,
        // the files written for this bot, not the ones of the template
        filesChanged: bot.files
          .map((file) => file.path)
          .filter(
            (path) =>
              path.startsWith("src/") &&
              !path.startsWith("src/core/") &&
              path.endsWith(".ts") &&
              !path.endsWith(".native.ts") &&
              !["src/index.ts", "src/index.test.ts", "src/types.ts"].includes(
                path,
              ),
          ),
      },
    })
  })
}

async function runModification(
  db: PrismaClient,
  job: Job,
  ai: AiClient,
  hooks: {
    onUsage: (usage: Usage) => unknown
    onProgress: (progress: Progress) => unknown
  },
) {
  const bot = job.botId
    ? await db.bot.findUnique({
        where: { id: job.botId },
        include: { files: { select: { path: true, content: true } } },
      })
    : null

  if (!bot) throw new AiError("This bot has been deleted")

  const result = await modifyBot(
    {
      prompt: job.prompt,
      files: bot.files,
      options: {
        runtime: bot.runtime as Runtime,
        packageManager: bot.packageManager as PackageManager,
        database: (bot.database as Database | null) ?? "auto",
      },
    },
    { ai, ...hooks },
  )

  await db.$transaction(async (tx) => {
    await tx.botFile.deleteMany({ where: { botId: bot.id } })
    await tx.botFile.createMany({
      data: result.files.map((file) => ({ ...file, botId: bot.id })),
    })
    await tx.bot.update({
      where: { id: bot.id },
      data: { updatedAt: new Date() },
    })
    await complete(tx, job.id, bot.id, {
      summary: result.summary,
      warnings: result.warnings,
      files: result.changed,
      deleted: result.deleted,
    })
    await tx.botRevision.create({
      data: {
        botId: bot.id,
        jobId: job.id,
        summary: result.summary,
        filesChanged: [
          ...result.changed.map((file) => file.path),
          ...result.deleted,
        ],
      },
    })
  })
}

/** Errors of the SDKs and of the database must not reach the user */
function publicMessage(error: unknown) {
  if (error instanceof AiError) return error.message
  if (error instanceof Error && error.constructor === Error) {
    return error.message
  }

  return "The generation failed, please try again"
}

/**
 * Run a queued job. Returns the id of the next queued job of the same bot.
 */
export async function runJob(db: PrismaClient, jobId: string, ai: AiClient) {
  const job = await claimJob(db, jobId)

  if (!job) return null

  let tokens = 0
  const limited: AiClient = {
    structured(request) {
      if (tokens > MAX_TOKENS) {
        throw new AiError("This request is too large, split it into several")
      }
      return ai.structured(request)
    },
  }

  const onUsage = (usage: Usage) => {
    tokens += Object.values(usage).reduce((sum, count) => sum + count, 0)
    return db.job.update({
      where: { id: jobId },
      data: {
        inputTokens: { increment: usage.inputTokens },
        outputTokens: { increment: usage.outputTokens },
        cacheReadTokens: { increment: usage.cacheReadTokens },
        cacheWriteTokens: { increment: usage.cacheWriteTokens },
      },
    })
  }
  const onProgress = (progress: Progress) =>
    db.job.updateMany({
      where: { id: jobId, status: "running" },
      data: { progress: { ...progress } },
    })

  try {
    const run = job.type === "create" ? runCreation : runModification
    await run(db, job, limited, { onUsage, onProgress })
  } catch (error) {
    // never log the prompt or the files
    console.error(`Job ${jobId} failed: ${describeAiFailure(error)}`)
    await db.job.updateMany({
      where: { id: jobId, status: "running" },
      data: {
        status: "failed",
        error: publicMessage(error).slice(0, 500),
        finishedAt: new Date(),
      },
    })
  }

  if (!job.botId) return null

  const next = await db.job.findFirst({
    where: { botId: job.botId, status: "queued" },
    orderBy: { createdAt: "asc" },
  })

  return next?.id ?? null
}

/**
 * Recover from a lost function: returns the up to date job, and whether its
 * runner has to be triggered again.
 */
export async function reconcileJob(db: PrismaClient, job: Job) {
  const now = Date.now()

  if (
    job.status === "running" &&
    job.startedAt &&
    now - job.startedAt.getTime() > JOB_TIMEOUT
  ) {
    const failed = await db.job.update({
      where: { id: job.id },
      data: {
        status: "failed",
        error: "The generation timed out",
        finishedAt: new Date(),
      },
    })

    return { job: failed, retrigger: false }
  }

  if (
    job.status === "queued" &&
    now - job.updatedAt.getTime() > RETRIGGER_AFTER
  ) {
    // touch it so that concurrent polls trigger it only once
    const { count } = await db.job.updateMany({
      where: { id: job.id, status: "queued", updatedAt: job.updatedAt },
      data: { updatedAt: new Date() },
    })

    return { job, retrigger: count === 1 }
  }

  return { job, retrigger: false }
}

/** A paid job which failed can be run again without paying, a few times */
export async function retryJob(
  db: PrismaClient,
  userId: string,
  id: string,
  isRefunded: (sessionId: string) => Promise<boolean>,
) {
  const job = await db.job.findFirst({ where: { id, userId } })

  if (!job || !canRetry(job)) return false

  // the refunds made by hand in Stripe are only known there
  if (job.stripeSessionId && (await isRefunded(job.stripeSessionId))) {
    await db.job.update({ where: { id }, data: { paidAt: null } })
    return false
  }

  const { count } = await db.job.updateMany({
    where: {
      id,
      userId,
      status: "failed",
      billing: "payment",
      paidAt: { not: null },
      retries: { lt: MAX_RETRIES },
      OR: [{ type: "create" }, { botId: { not: null } }],
    },
    data: {
      status: "queued",
      error: null,
      progress: { step: "planning" },
      retries: { increment: 1 },
    },
  })

  return count === 1
}
