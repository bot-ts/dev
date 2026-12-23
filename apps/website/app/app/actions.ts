"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { signIn } from "@/lib/auth"
import { findActiveSubscription } from "@/lib/billing/quota"
import {
  createPortalSession,
  createSubscriptionCheckout,
  expireCheckout,
} from "@/lib/billing/stripe"
import { safeCallbackUrl } from "@/lib/callback-url"
import { AppError } from "@/lib/errors"
import { isAllowedRedirectUri } from "@/lib/oauth/redirect"
import { issueCode } from "@/lib/oauth/service"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

const MAX_BOTS = 200

const field = (data: FormData, name: string) => String(data.get(name) ?? "")

export async function linkAccountAction(
  provider: "discord" | "github",
  callbackUrl: string,
) {
  await requireUser()
  await signIn(provider, { redirectTo: safeCallbackUrl(callbackUrl) })
}

async function billingRedirect(create: (userId: string) => Promise<string>) {
  const { id } = await requireUser("/app/billing")
  let url: string

  try {
    url = await create(id)
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Stripe error")
    redirect("/app/billing?error=unavailable")
  }

  redirect(url)
}

export async function subscribeAction() {
  await billingRedirect(async (userId) =>
    (await findActiveSubscription(prisma, userId))
      ? createPortalSession(userId)
      : createSubscriptionCheckout(userId),
  )
}

export async function portalAction() {
  await billingRedirect(createPortalSession)
}

export async function revokeTokenAction(tokenId: string) {
  const { id: userId } = await requireUser("/app/account")

  await prisma.oAuthToken.updateMany({
    where: { id: tokenId, userId },
    data: { revokedAt: new Date() },
  })
  revalidatePath("/app/account")
}

export async function deleteBotAction(botId: string) {
  const { id: userId } = await requireUser()
  const bot = await prisma.bot.findFirst({ where: { id: botId, userId } })

  if (!bot) redirect("/app")

  const busy = await prisma.job.count({
    where: { botId, status: { in: ["queued", "running"] } },
  })

  if (busy) redirect(`/app/bots/${botId}?error=busy`)

  const unpaid = await prisma.job.findMany({
    where: { botId, status: "awaiting_payment" },
  })

  for (const job of unpaid) {
    if (job.stripeSessionId) await expireCheckout(job.stripeSessionId)
  }

  await prisma.job.updateMany({
    where: { botId, status: "awaiting_payment" },
    data: { status: "failed", error: "The bot has been deleted" },
  })
  await prisma.bot.delete({ where: { id: botId } })
  redirect("/app")
}

export async function connectAction(data: FormData) {
  const { id: userId } = await requireUser("/app/connect")
  const redirectUri = field(data, "redirect_uri")
  const state = field(data, "state")

  if (!isAllowedRedirectUri(redirectUri)) {
    throw new AppError(400, "Invalid redirect_uri")
  }

  const callback = new URL(redirectUri)
  callback.searchParams.set("state", state)

  if (field(data, "decision") !== "allow") {
    callback.searchParams.set("error", "access_denied")
    redirect(callback.toString())
  }

  let botId = field(data, "bot")

  if (!botId) {
    if ((await prisma.bot.count({ where: { userId } })) >= MAX_BOTS) {
      throw new AppError(409, "Too many bots")
    }

    const bot = await prisma.bot.create({
      data: {
        userId,
        name: field(data, "name").trim().slice(0, 40) || "local-bot",
        description: "Imported from a local dashboard",
      },
    })
    botId = bot.id
  }

  const code = await issueCode(prisma, {
    userId,
    botId,
    redirectUri,
    codeChallenge: field(data, "code_challenge"),
  })

  callback.searchParams.set("code", code)
  redirect(callback.toString())
}
