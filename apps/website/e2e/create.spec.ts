import {
  control,
  createBody,
  expect,
  payJob,
  postApi,
  prisma,
  test,
} from "./fixtures"
import { SERVICES_URL } from "./support/env"
import { signedEvent } from "./support/services"

const describeBot = "A bot counting the coins of the members"

test("pay for a bot, follow its generation, open it", async ({
  page,
  account,
}) => {
  await page.goto("/app")
  await expect(page.getByText("No bot yet")).toBeVisible()
  await page.getByLabel("Describe your bot").fill(describeBot)
  await page.getByRole("button", { name: "Create the bot" }).click()

  await expect(page).toHaveURL(/\/app\/jobs\//)
  await page.getByRole("button", { name: "Pay 1 €" }).click()
  await expect(page.getByRole("checkbox")).toBeFocused()
  await payJob(page)
  await expect(page).toHaveURL(new RegExp(`^${SERVICES_URL}/checkout/`))
  await expect(page.getByText("price_bot")).toBeVisible()
  await page.getByRole("button", { name: "Pay" }).click()

  await expect(page).toHaveURL(/\/app\/jobs\//)
  await expect(page.getByText("A bot with a coin balance")).toBeVisible({
    timeout: 60_000,
  })
  await expect(
    page.getByRole("link", { name: "Launch your bot" }),
  ).toHaveAttribute("href", /\/app\/bots\/.+\/launch/)
  await page.getByRole("link", { name: "See the files" }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: "coin-bot" }),
  ).toBeVisible()

  const payment = await prisma.payment.findFirstOrThrow({
    where: { userId: account.id },
  })
  expect(payment.consentAt).toBeTruthy()
  await page.goto("/app/billing")
  await expect(page.getByText("Bot creation")).toBeVisible()
  await expect(
    page.getByRole("link", { name: "Withdraw from contract here" }),
  ).toBeHidden()
  const confirmation = await page.request.get(`/app/api/orders/${payment.id}`)
  expect(await confirmation.text()).toContain("I lose my right of withdrawal")
})

test("leaving the checkout keeps the job payable", async ({
  page,
  account,
}) => {
  await page.goto("/app")
  await page.getByLabel("Describe your bot").fill(describeBot)
  await page.getByRole("button", { name: "Create the bot" }).click()
  await payJob(page)
  await page.getByRole("link", { name: "Cancel" }).click()

  const job = await prisma.job.findFirstOrThrow({
    where: { userId: account.id },
  })
  await page.goto("/app")
  await expect(page.getByRole("heading", { name: "In progress" })).toBeVisible()
  await page.goto(`/app/jobs/${job.id}`)
  await expect(page.getByText("Payment required")).toBeVisible()
  await payJob(page)
  await page.getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("A bot with a coin balance")).toBeVisible({
    timeout: 60_000,
  })
})

test("an expired checkout fails the job without charging", async ({
  page,
  account,
}) => {
  const job = await account.job({
    status: "awaiting_payment",
    stripeSessionId: `cs_${account.id}`,
    checkoutUrl: `${SERVICES_URL}/checkout/none`,
  })
  const { payload, header } = signedEvent("checkout.session.expired", {
    id: job.stripeSessionId,
    mode: "payment",
    metadata: { jobId: job.id },
  })
  const send = (signature: string) =>
    page.request.post("/app/api/stripe/webhook", {
      data: payload,
      headers: { "stripe-signature": signature },
    })

  expect((await send("t=1,v1=forged")).status()).toBe(400)
  expect((await send(header)).status()).toBe(200)
  await page.goto(`/app/jobs/${job.id}`)
  await expect(page.getByText("The payment was not completed")).toBeVisible()
  await expect(page.getByRole("button", { name: /Retry/ })).toBeHidden()
})

test("Stripe being down is told and leaves no job", async ({
  page,
  account,
}) => {
  await control("/stripe/failing", { userId: account.id })
  await page.goto("/app")
  await page.getByLabel("Describe your bot").fill(describeBot)
  await page.getByRole("button", { name: "Create the bot" }).click()
  await expect(page.getByText("Payments are unavailable")).toBeVisible()
  expect(await prisma.job.count({ where: { userId: account.id } })).toBe(0)
})

test("Pro creates without checkout, with the chosen options", async ({
  page,
  account,
}) => {
  await account.subscribe()
  await page.goto("/app")
  await page.getByLabel("Describe your bot").fill(describeBot)

  await page.locator("#runtime").click()
  await page.getByRole("option", { name: /deno/i }).click()
  await expect(page.locator("#package-manager")).toBeDisabled()
  await page.locator("#runtime").click()
  await page.getByRole("option", { name: /bun/i }).click()
  await expect(page.locator("#package-manager")).toContainText(/bun/i)
  await page.locator("#prefix").fill("?")
  await page.getByRole("button", { name: "Create the bot" }).click()

  await expect(page).toHaveURL(/\/app\/jobs\//)
  await expect(page.getByText("A bot with a coin balance")).toBeVisible({
    timeout: 60_000,
  })
  const bot = await prisma.bot.findFirstOrThrow({
    where: { userId: account.id },
  })
  expect(bot).toMatchObject({
    runtime: "bun",
    packageManager: "bun",
    prefix: "?",
  })
})

test("Pro pays past its 10 creations of the month", async ({
  page,
  account,
}) => {
  await account.subscribe()
  await Promise.all(
    Array.from({ length: 10 }, () =>
      account.job({
        status: "done",
        billing: "subscription",
        createdAt: new Date(Date.now() - 7_200_000),
      }),
    ),
  )
  const response = await postApi(page, "/app/api/jobs", createBody())
  expect(response.status()).toBe(402)
  expect((await response.json()).checkoutUrl).toContain("/app/jobs/")
})

test("a paid generation that failed is retried for free", async ({
  page,
  account,
}) => {
  const job = await account.job({
    error: "The model did not answer",
    paidAt: new Date(),
  })
  await page.goto("/app")
  await page.locator(`a[href="/app/jobs/${job.id}"]`).first().click()
  await expect(page.getByText("The generation failed")).toBeVisible()
  await expect(page.getByText("The model did not answer")).toBeVisible()
  await page.getByRole("button", { name: "Retry, already paid" }).click()
  await expect(page.getByText("A bot with a coin balance")).toBeVisible({
    timeout: 60_000,
  })
})

test("an order refunded in Stripe cannot be started again", async ({
  page,
  account,
}) => {
  const failure = {
    error: "The model did not answer",
    paidAt: new Date(),
  }
  const refunded = await account.job({
    ...failure,
    stripeSessionId: `cs_refunded_${account.id}`,
  })
  const url = `/app/api/jobs/${refunded.id}/retry`
  expect((await postApi(page, url)).status()).toBe(409)
  await page.goto(`/app/jobs/${refunded.id}`)
  await expect(page.getByText("The generation failed")).toBeVisible()
  await expect(page.getByRole("button", { name: /Retry/ })).toBeHidden()

  const exhausted = await account.job({ ...failure, retries: 3 })
  await page.goto(`/app/jobs/${exhausted.id}`)
  await expect(page.getByText("Contact us to be refunded.")).toBeVisible()
  await expect(page.getByRole("button", { name: /Retry/ })).toBeHidden()
})

test("wrong requests are refused", async ({ page, account }) => {
  const send = async (data: unknown) => {
    const response = await postApi(page, "/app/api/jobs", data)
    return `${response.status()} ${(await response.json()).error}`
  }

  expect(await send(createBody({ prompt: "a" }))).toMatch(/^400 prompt: /)
  expect(await send(createBody({ prefix: "a b" }))).toMatch(/^400 prefix: /)
  expect(await send(createBody({ packageManager: "deno" }))).toMatch(
    /^400 packageManager: /,
  )
  expect(
    await send({ type: "modify", botId: "nope", prompt: "Add a leaderboard" }),
  ).toMatch(/^404 /)
  const crossOrigin = await page.request.post("/app/api/jobs", {
    data: createBody(),
    headers: { Origin: "https://evil.example" },
  })
  expect(crossOrigin.status()).toBe(403)
  expect(await prisma.job.count({ where: { userId: account.id } })).toBe(0)
})

test("the requests of a user are limited", async ({ page, account }) => {
  await Promise.all(
    Array.from({ length: 10 }, () => account.job({ status: "queued" })),
  )
  const response = await postApi(page, "/app/api/jobs", createBody())
  expect(response.status()).toBe(429)
})
