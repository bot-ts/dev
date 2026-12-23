import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { s256, verifyPkce } from "@/lib/oauth/pkce"
import { isAllowedRedirectUri } from "@/lib/oauth/redirect"
import {
  ACCESS_TTL,
  CODE_TTL,
  exchangeCode,
  issueCode,
  REFRESH_TTL,
  refreshTokens,
  verifyAccessToken,
} from "@/lib/oauth/service"
import { createTestDatabase, createUser } from "./db"

const redirectUri = "http://127.0.0.1:3170/api/saas/callback"
const verifier = "a".repeat(64)

describe("redirect_uri", () => {
  test("accepts the local dashboard callback", () => {
    expect(isAllowedRedirectUri(redirectUri)).toBe(true)
    expect(
      isAllowedRedirectUri("http://localhost:65535/api/saas/callback"),
    ).toBe(true)
  })

  test.each([
    "https://127.0.0.1:3170/api/saas/callback",
    "http://127.0.0.1/api/saas/callback",
    "http://127.0.0.1:0/api/saas/callback",
    "http://127.0.0.1:65536/api/saas/callback",
    "http://127.1:3170/api/saas/callback",
    "http://[::1]:3170/api/saas/callback",
    "http://0.0.0.0:3170/api/saas/callback",
    "http://127.0.0.1.evil.com:3170/api/saas/callback",
    "http://localhost.evil.com:3170/api/saas/callback",
    "http://evil.com@127.0.0.1:3170/api/saas/callback",
    "http://127.0.0.1:3170@evil.com/api/saas/callback",
    "http://127.0.0.1:3170/api/saas/callback/",
    "http://127.0.0.1:3170/api/saas/callback?next=https://evil.com",
    "http://127.0.0.1:3170/api/saas/callback#x",
    "http://127.0.0.1:3170/x/../api/saas/callback",
    "javascript:alert(1)",
    "",
  ])("refuses %s", (uri) => {
    expect(isAllowedRedirectUri(uri)).toBe(false)
  })
})

test("PKCE S256", () => {
  // RFC 7636 appendix B
  expect(
    verifyPkce(
      "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    ),
  ).toBe(true)
  expect(verifyPkce("b".repeat(64), s256(verifier))).toBe(false)
  expect(verifyPkce("short", s256("short"))).toBe(false)
})

describe("code exchange", () => {
  let database: Awaited<ReturnType<typeof createTestDatabase>>
  let userId: string
  let botId: string

  beforeAll(async () => {
    database = await createTestDatabase()
    userId = (await createUser(database.db)).id
    botId = (await database.db.bot.create({ data: { userId, name: "local" } }))
      .id
  })
  afterAll(() => database.close())

  const issue = (now = new Date()) =>
    issueCode(
      database.db,
      { userId, botId, redirectUri, codeChallenge: s256(verifier) },
      now,
    )
  const exchange = (code: string, overrides = {}, now = new Date()) =>
    exchangeCode(
      database.db,
      { code, codeVerifier: verifier, redirectUri, ...overrides },
      now,
    )

  test("returns tokens scoped to the bot, stored hashed", async () => {
    const tokens = await exchange(await issue())

    expect(tokens).toMatchObject({
      token_type: "Bearer",
      expires_in: 3600,
      bot_id: botId,
      account: { name: "Ada" },
      quota: { plan: "free", creations: { used: 0, included: 0 } },
    })

    const rows = await database.db.oAuthToken.findMany()
    expect(JSON.stringify(rows)).not.toContain(tokens.access_token)
    expect(JSON.stringify(rows)).not.toContain(tokens.refresh_token)
    expect(await verifyAccessToken(database.db, tokens.access_token)).toEqual({
      userId,
      botId,
    })
    expect(
      await verifyAccessToken(
        database.db,
        tokens.access_token,
        new Date(Date.now() + ACCESS_TTL + 1),
      ),
    ).toBeNull()
  })

  test("codes are single use and expire", async () => {
    const code = await issue()
    await exchange(code)
    await expect(exchange(code)).rejects.toThrow("Invalid or expired")

    const old = await issue(new Date(Date.now() - CODE_TTL - 1))
    await expect(exchange(old)).rejects.toThrow("Invalid or expired")
  })

  test("needs the verifier and the same redirect_uri", async () => {
    await expect(
      exchange(await issue(), { codeVerifier: "b".repeat(64) }),
    ).rejects.toThrow()
    await expect(
      exchange(await issue(), {
        redirectUri: "http://localhost:3170/api/saas/callback",
      }),
    ).rejects.toThrow()
  })

  test("refuses a code for another user's bot or a foreign redirect", async () => {
    const other = await createUser(database.db, "Eve")
    const input = {
      userId: other.id,
      botId,
      redirectUri,
      codeChallenge: s256(verifier),
    }

    await expect(issueCode(database.db, input)).rejects.toThrow("Bot not found")
    await expect(
      issueCode(database.db, {
        ...input,
        userId,
        redirectUri: "https://evil.com",
      }),
    ).rejects.toThrow("redirect_uri")
  })

  test("refresh tokens rotate, expire and can be revoked", async () => {
    const tokens = await exchange(await issue())
    const next = await refreshTokens(database.db, tokens.refresh_token)

    expect(next.bot_id).toBe(botId)
    await expect(
      refreshTokens(database.db, tokens.refresh_token),
    ).rejects.toThrow()
    expect(await verifyAccessToken(database.db, tokens.access_token)).toBeNull()
    await expect(
      refreshTokens(
        database.db,
        next.refresh_token,
        new Date(Date.now() + REFRESH_TTL + 1),
      ),
    ).rejects.toThrow()

    await database.db.oAuthToken.updateMany({ data: { revokedAt: new Date() } })
    expect(await verifyAccessToken(database.db, next.access_token)).toBeNull()
    await expect(
      refreshTokens(database.db, next.refresh_token),
    ).rejects.toThrow()
  })
})
