import { getQuota } from "@/lib/billing/quota"
import { AppError } from "@/lib/errors"
import type { PrismaClient } from "@/lib/generated/prisma/client"
import {
  hashToken,
  isCodeChallenge,
  randomToken,
  verifyPkce,
} from "@/lib/oauth/pkce"
import { isAllowedRedirectUri } from "@/lib/oauth/redirect"

export const CODE_TTL = 5 * 60_000
export const ACCESS_TTL = 60 * 60_000
export const REFRESH_TTL = 90 * 24 * 60 * 60_000

const invalidGrant = () =>
  new AppError(400, "Invalid or expired grant", "invalid_grant")

export async function issueCode(
  db: PrismaClient,
  input: {
    userId: string
    botId: string
    redirectUri: string
    codeChallenge: string
  },
  now = new Date(),
) {
  if (!isAllowedRedirectUri(input.redirectUri)) {
    throw new AppError(400, "Invalid redirect_uri", "invalid_request")
  }

  if (!isCodeChallenge(input.codeChallenge)) {
    throw new AppError(400, "Invalid code_challenge", "invalid_request")
  }

  const bot = await db.bot.findFirst({
    where: { id: input.botId, userId: input.userId },
  })

  if (!bot) throw new AppError(404, "Bot not found")

  const code = randomToken()

  await db.oAuthCode.create({
    data: {
      ...input,
      codeHash: hashToken(code),
      expiresAt: new Date(now.getTime() + CODE_TTL),
    },
  })

  return code
}

function newTokens(now: Date) {
  const access = randomToken()
  const refresh = randomToken()

  return {
    access,
    refresh,
    data: {
      accessHash: hashToken(access),
      refreshHash: hashToken(refresh),
      accessExpiresAt: new Date(now.getTime() + ACCESS_TTL),
      refreshExpiresAt: new Date(now.getTime() + REFRESH_TTL),
    },
  }
}

async function tokenResponse(
  db: PrismaClient,
  tokens: { access: string; refresh: string },
  token: { userId: string; botId: string },
  now: Date,
) {
  return {
    token_type: "Bearer" as const,
    access_token: tokens.access,
    refresh_token: tokens.refresh,
    expires_in: ACCESS_TTL / 1000,
    bot_id: token.botId,
    ...(await botStatus(db, token.userId, token.botId, now)),
  }
}

export async function botStatus(
  db: PrismaClient,
  userId: string,
  botId: string,
  now = new Date(),
) {
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { name: true, email: true },
  })

  return {
    account: { name: user.name ?? user.email ?? "Account" },
    quota: await getQuota(db, userId, botId, now),
  }
}

export async function exchangeCode(
  db: PrismaClient,
  input: { code: string; codeVerifier: string; redirectUri: string },
  now = new Date(),
) {
  const codeHash = hashToken(input.code)

  // single use, consumed even when the rest of the request is wrong
  const { count } = await db.oAuthCode.updateMany({
    where: { codeHash, usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  })

  if (!count) throw invalidGrant()

  const code = await db.oAuthCode.findUniqueOrThrow({ where: { codeHash } })

  if (
    code.redirectUri !== input.redirectUri ||
    !verifyPkce(input.codeVerifier, code.codeChallenge)
  ) {
    throw invalidGrant()
  }

  const tokens = newTokens(now)

  await db.oAuthToken.create({
    data: { ...tokens.data, userId: code.userId, botId: code.botId },
  })

  return tokenResponse(db, tokens, code, now)
}

export async function refreshTokens(
  db: PrismaClient,
  refreshToken: string,
  now = new Date(),
) {
  const refreshHash = hashToken(refreshToken)
  const current = await db.oAuthToken.findUnique({ where: { refreshHash } })
  const tokens = newTokens(now)

  if (!current) throw invalidGrant()

  // rotation: the previous refresh token stops working
  const { count } = await db.oAuthToken.updateMany({
    where: { refreshHash, revokedAt: null, refreshExpiresAt: { gt: now } },
    data: tokens.data,
  })

  if (!count) throw invalidGrant()

  return tokenResponse(db, tokens, current, now)
}

export async function verifyAccessToken(
  db: PrismaClient,
  accessToken: string,
  now = new Date(),
) {
  const token = await db.oAuthToken.findUnique({
    where: { accessHash: hashToken(accessToken) },
  })

  if (!token || token.revokedAt || token.accessExpiresAt <= now) return null

  await db.oAuthToken.update({
    where: { id: token.id },
    data: { lastUsedAt: now },
  })

  return { userId: token.userId, botId: token.botId }
}
