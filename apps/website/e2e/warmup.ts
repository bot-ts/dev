import { test } from "./fixtures"

// next dev compiles each route on its first request
test("compile the routes", async ({ page, account }) => {
  test.setTimeout(240_000)
  const bot = await account.bot()
  const job = await account.job()

  for (const url of [
    "/",
    "/fr",
    "/pricing",
    "/bots",
    "/bots/ticket-bot",
    "/docs/installation",
    "/app",
    "/app/billing",
    "/app/account",
    "/app/connect",
    `/app/bots/${bot.id}`,
    `/app/bots/${bot.id}/launch`,
    `/app/jobs/${job.id}`,
  ]) {
    await page.goto(url)
  }

  await Promise.all(
    [
      "/api/assistant",
      "/app/api/jobs",
      `/app/api/jobs/${job.id}/retry`,
      `/app/api/jobs/${job.id}/run`,
      "/app/api/oauth/token",
      "/app/api/stripe/webhook",
      `/app/api/bots/${bot.id}/github`,
      `/app/api/bots/${bot.id}/modifications`,
    ].map((url) => page.request.post(url)),
  )
  await page.request.get(`/app/api/bots/${bot.id}/zip`)
})
