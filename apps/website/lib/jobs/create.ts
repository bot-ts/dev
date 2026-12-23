import { getQuota, isCovered } from "@/lib/billing/quota"
import { AppError } from "@/lib/errors"
import {
  containsDiscordToken,
  findImportError,
  type ProjectFile,
} from "@/lib/files"
import type { Prisma, PrismaClient } from "@/lib/generated/prisma/client"
import {
  type BotOptions,
  importFiles,
  type PackageManager,
  type Runtime,
} from "@/lib/generation/project"

export const MAX_JOBS_PER_HOUR = 20
export const MAX_PENDING_JOBS = 10
const HOUR = 3_600_000

export type CreateJobInput = { userId: string; prompt: string } & (
  | { type: "create"; options: BotOptions }
  | { type: "modify"; botId: string; files?: ProjectFile[] }
)

export interface CreateJobDependencies {
  createCheckout: (job: {
    id: string
    userId: string
    type: "create" | "modify"
  }) => Promise<{ sessionId: string; url: string }>
  now?: () => Date
}

export async function assertRateLimit(
  db: Prisma.TransactionClient,
  userId: string,
  now: Date,
) {
  const recent = await db.job.count({
    where: { userId, createdAt: { gt: new Date(now.getTime() - HOUR) } },
  })
  const pending = await db.job.count({
    where: {
      userId,
      status: { in: ["awaiting_payment", "queued", "running"] },
      createdAt: { gt: new Date(now.getTime() - 24 * HOUR) },
    },
  })

  if (recent >= MAX_JOBS_PER_HOUR || pending >= MAX_PENDING_JOBS) {
    throw new AppError(429, "Too many requests, try again later")
  }
}

async function prepareModification(
  tx: Prisma.TransactionClient,
  userId: string,
  botId: string,
  incoming?: ProjectFile[],
) {
  const bot = await tx.bot.findFirst({
    where: { id: botId, userId },
    include: { files: { select: { path: true, content: true } } },
  })

  if (!bot) throw new AppError(404, "Bot not found")

  const busy = await tx.job.count({
    where: { botId, status: { in: ["queued", "running"] } },
  })

  if (busy) {
    throw new AppError(409, "A modification of this bot is already in progress")
  }

  if (!incoming?.length) {
    if (!bot.files.length) {
      throw new AppError(409, "This bot has no files yet", "empty_bot")
    }
    return
  }

  const error = findImportError(incoming)
  if (error) throw new AppError(400, error)

  const files = await importFiles(bot.files, incoming, {
    name: bot.name,
    runtime: bot.runtime as Runtime,
    packageManager: bot.packageManager as PackageManager,
  })

  await tx.botFile.deleteMany({ where: { botId } })
  await tx.botFile.createMany({
    data: files.map((file) => ({ ...file, botId })),
  })
}

export async function createJob(
  db: PrismaClient,
  input: CreateJobInput,
  dependencies: CreateJobDependencies,
) {
  const now = dependencies.now?.() ?? new Date()

  if (containsDiscordToken(input.prompt)) {
    throw new AppError(
      400,
      "Your prompt seems to contain a Discord bot token. Never share it, reset it if needed.",
    )
  }

  const job = await db.$transaction(
    async (tx) => {
      // serializes the quota and rate limit checks of a user
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${input.userId}))`
      await assertRateLimit(tx, input.userId, now)

      const botId = input.type === "modify" ? input.botId : null

      if (input.type === "modify") {
        await prepareModification(tx, input.userId, input.botId, input.files)
      }

      const quota = await getQuota(tx, input.userId, botId, now)
      const covered = isCovered(quota, input.type)

      return tx.job.create({
        data: {
          userId: input.userId,
          botId,
          type: input.type,
          prompt: input.prompt,
          options: input.type === "create" ? { ...input.options } : undefined,
          status: covered ? "queued" : "awaiting_payment",
          billing: covered ? "subscription" : "payment",
          createdAt: now,
        },
      })
    },
    { timeout: 30_000 },
  )

  if (job.status === "queued") return { job, checkoutUrl: undefined }

  try {
    const checkout = await dependencies.createCheckout(job)
    const updated = await db.job.update({
      where: { id: job.id },
      data: {
        stripeSessionId: checkout.sessionId,
        checkoutUrl: checkout.url,
      },
    })

    return { job: updated, checkoutUrl: checkout.url }
  } catch (error) {
    await db.job.delete({ where: { id: job.id } })
    throw error
  }
}
