"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { signIn } from "@/lib/auth"
import { findActiveSubscription } from "@/lib/billing/quota"
import {
  createPortalSession,
  createSubscriptionCheckout,
  deleteCustomer,
  expireCheckout,
  refundPayment,
} from "@/lib/billing/stripe"
import { settleWithdrawals, withdraw } from "@/lib/billing/withdrawal"
import { safeCallbackUrl } from "@/lib/callback-url"
import { deleteAccount, deleteBot } from "@/lib/deletion"
import { AppError } from "@/lib/errors"
import { GITHUB_PUSH_SCOPE } from "@/lib/github-access"
import { getLocale } from "@/lib/i18n/server"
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

/** The access to the repositories is not asked before the first push */
export async function authorizeGitHubAction(callbackUrl: string) {
  await requireUser()
  await signIn(
    "github",
    { redirectTo: safeCallbackUrl(callbackUrl) },
    { scope: GITHUB_PUSH_SCOPE },
  )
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

const hasConsent = (data: FormData) => field(data, "consent") === "on"

export async function subscribeAction(data: FormData) {
  if (!hasConsent(data)) redirect("/app/billing")

  const locale = await getLocale()
  await billingRedirect(async (userId) =>
    (await findActiveSubscription(prisma, userId))
      ? createPortalSession(userId)
      : createSubscriptionCheckout(userId, locale),
  )
}

export async function payJobAction(jobId: string, data: FormData) {
  const page = `/app/jobs/${encodeURIComponent(jobId)}`
  const { id: userId } = await requireUser(page)
  const job = await prisma.job.findFirst({
    where: { id: jobId, userId, status: "awaiting_payment" },
  })

  if (!job?.checkoutUrl || !hasConsent(data)) redirect(page)

  await prisma.job.update({
    where: { id: jobId },
    data: { consentAt: new Date(), locale: await getLocale() },
  })
  redirect(job.checkoutUrl)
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

  await deleteBot(prisma, botId, { expireCheckout })
  redirect("/app")
}

export async function deleteAccountAction() {
  const { id } = await requireUser("/app/account")

  try {
    await deleteAccount(prisma, id, {
      expireCheckout,
      deleteCustomer,
      settleRefunds: (userId) =>
        settleWithdrawals(prisma, { userId }, { refund: refundPayment }),
    })
  } catch (error) {
    console.error(
      `Account not deleted: ${error instanceof Error ? error.name : "unknown"}`,
    )
    redirect("/app/account?error=delete")
  }

  const store = await cookies()
  for (const { name } of store.getAll()) {
    if (name.includes("authjs.session-token")) {
      store.set(name, "", {
        maxAge: 0,
        path: "/",
        secure: name.startsWith("__Secure-"),
      })
    }
  }
  redirect("/")
}

const withdrawalSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().max(254),
})

export async function withdrawAction(paymentId: string, data: FormData) {
  const page = `/app/withdraw/${encodeURIComponent(paymentId)}`
  const { id: userId } = await requireUser(page)
  const statement = withdrawalSchema.safeParse({
    name: field(data, "name"),
    email: field(data, "email").trim(),
  })

  if (!statement.success) redirect(`${page}?error=invalid`)

  await withdraw(
    prisma,
    { ...statement.data, userId, paymentId, locale: await getLocale() },
    { refund: refundPayment },
  )
  redirect(page)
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
