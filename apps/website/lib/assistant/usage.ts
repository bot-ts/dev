import { createHmac } from "node:crypto"
import { AppError } from "@/lib/errors"
import type { PrismaClient } from "@/lib/generated/prisma/client"

const SITE = "*"

const limits = {
  visitor: 25,
  site: Number(process.env.ASSISTANT_DAILY_LIMIT) || 1000,
}

export function visitorOf(request: Request, day: string) {
  const address =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"

  return createHmac("sha256", process.env.AUTH_SECRET ?? "")
    .update(`${day}:${address}`)
    .digest("hex")
}

/** Counts a question, and refuses it over the daily limits */
export async function consumeQuestion(
  db: PrismaClient,
  request: Request,
  { now = new Date(), max = limits } = {},
) {
  const day = now.toISOString().slice(0, 10)

  const add = async (visitor: string) => {
    const { count } = await db.assistantUsage.upsert({
      where: { day_visitor: { day, visitor } },
      create: { day, visitor, count: 1 },
      update: { count: { increment: 1 } },
    })
    return count
  }

  if ((await add(visitorOf(request, day))) > max.visitor) {
    throw new AppError(
      429,
      "That was a lot of questions for today. The docs and our Discord server are open.",
    )
  }

  const total = await add(SITE)

  if (total === 1) {
    await db.assistantUsage.deleteMany({ where: { day: { lt: day } } })
  }

  if (total > max.site) {
    throw new AppError(
      429,
      "Bit answered a lot of people today and is resting. The docs and our Discord server are open.",
    )
  }
}
