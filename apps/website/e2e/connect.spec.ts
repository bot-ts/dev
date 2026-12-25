import { randomBytes } from "node:crypto"
import type { APIRequestContext, Page } from "@playwright/test"
import { s256 } from "@/lib/oauth/pkce"
import { expect, generatedFiles, prisma, test } from "./fixtures"

const REDIRECT_URI = "http://127.0.0.1:4999/api/saas/callback"

const connectUrl = (challenge: string, redirect = REDIRECT_URI) =>
  `/app/connect?${new URLSearchParams({
    client: "local-dashboard",
    redirect_uri: redirect,
    state: "the-state",
    code_challenge: challenge,
    code_challenge_method: "S256",
  })}`

/** Answers in place of the local dashboard of the user */
async function openConnect(page: Page) {
  const verifier = randomBytes(32).toString("base64url")
  await page.route(`${REDIRECT_URI}**`, (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Dashboard</h1>" }),
  )
  await page.goto(connectUrl(s256(verifier)))
  return verifier
}

async function decide(page: Page, decision: "Allow" | "Cancel") {
  await page.getByRole("button", { name: decision }).click()
  await page.waitForURL(`${REDIRECT_URI}**`)
  return new URL(page.url()).searchParams
}

const token = (request: APIRequestContext, data: Record<string, string>) =>
  request.post("/app/api/oauth/token", { data })

test("connect a dashboard, modify the bot from it, revoke it", async ({
  page,
  account,
  playwright,
  baseURL,
}) => {
  await account.subscribe()
  const bot = await account.bot({}, generatedFiles())
  const other = await account.bot({ name: "other-bot" })
  const verifier = await openConnect(page)
  await page.getByRole("radio", { name: bot.name }).check()
  const params = await decide(page, "Allow")
  expect(params.get("state")).toBe("the-state")

  const dashboard = await playwright.request.newContext({ baseURL })
  const grant = {
    grant_type: "authorization_code",
    code: params.get("code") ?? "",
    code_verifier: verifier,
    redirect_uri: REDIRECT_URI,
  }
  const response = await token(dashboard, grant)
  expect(response.status()).toBe(200)
  const tokens = await response.json()
  expect(tokens.bot_id).toBe(bot.id)

  const refreshed = await token(dashboard, {
    grant_type: "refresh_token",
    refresh_token: tokens.refresh_token,
  })
  expect(refreshed.status()).toBe(200)
  const headers = {
    Authorization: `Bearer ${(await refreshed.json()).access_token}`,
  }
  const status = (id: string) =>
    dashboard.get(`/app/api/bots/${id}/status`, { headers })

  expect((await status(bot.id)).status()).toBe(200)
  expect((await status(other.id)).status()).toBe(403)

  // like the dashboard, which only sends the sources
  const sources = generatedFiles().filter(({ path }) => path.startsWith("src/"))
  const modification = await dashboard.post(
    `/app/api/bots/${bot.id}/modifications`,
    { headers, data: { prompt: "Add a leaderboard", files: sources } },
  )
  expect(modification.status()).toBe(202)
  const { jobId } = await modification.json()
  await expect
    .poll(
      async () =>
        (
          await (
            await dashboard.get(`/app/api/jobs/${jobId}`, { headers })
          ).json()
        ).status,
      { timeout: 60_000 },
    )
    .toBe("done")

  await page.goto("/app/account")
  await page.getByRole("button", { name: "Revoke" }).first().click()
  await expect(page.getByText("No dashboard is connected.")).toBeVisible()
  expect((await status(bot.id)).status()).toBe(401)
  await dashboard.dispose()
})

test("a code is used once, with its verifier", async ({ page, account }) => {
  await account.bot()
  const verifier = await openConnect(page)
  const code = (await decide(page, "Allow")).get("code") ?? ""
  const grant = {
    grant_type: "authorization_code",
    code,
    code_verifier: verifier,
    redirect_uri: REDIRECT_URI,
  }
  expect((await token(page.request, grant)).status()).toBe(200)
  const again = await token(page.request, grant)
  expect(again.status()).toBe(400)
  expect((await again.json()).error).toBe("invalid_grant")

  const secondVerifier = await openConnect(page)
  const second = (await decide(page, "Allow")).get("code") ?? ""
  expect(second).not.toBe(code)
  expect(secondVerifier).not.toBe(verifier)
  const wrong = await token(page.request, { ...grant, code: second })
  expect((await wrong.json()).error).toBe("invalid_grant")
})

test("import a new bot or refuse", async ({ page, account }) => {
  await openConnect(page)
  await page.getByLabel("Name of the imported bot").fill("imported-bot")
  expect((await decide(page, "Allow")).get("code")).toBeTruthy()
  expect(
    await prisma.bot.count({
      where: { userId: account.id, name: "imported-bot" },
    }),
  ).toBe(1)

  await openConnect(page)
  expect((await decide(page, "Cancel")).get("error")).toBe("access_denied")
})

test("only a local dashboard can connect", async ({ page, account: _ }) => {
  const challenge = s256("x".repeat(43))
  for (const url of [
    connectUrl(challenge, "https://evil.example/api/saas/callback"),
    connectUrl("too-short"),
    "/app/connect",
  ]) {
    await page.goto(url)
    await expect(page.getByText("Invalid connection request")).toBeVisible()
  }
})
