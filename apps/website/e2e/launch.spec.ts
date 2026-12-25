import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"

const steps = [
  "Create the bot on Discord",
  "Start it on your computer",
  "Invite it to your server",
  "Try it",
  "Keep it online day and night",
  "Update it later",
]

const capture = (page: Page, name: string) =>
  page.screenshot({
    path: `e2e/results/launch-guide/${name}.png`,
    fullPage: true,
  })

test("follow the guide from the bot page to the end", async ({
  page,
  account,
}) => {
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByRole("link", { name: "Launch your bot" }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: "Launch your bot" }),
  ).toBeVisible()
  await expect(page.getByText("Server Members Intent").first()).toBeVisible()
  await expect(page.getByText("Message Content Intent").first()).toBeVisible()
  await capture(page, "start")

  for (const [index, step] of steps.entries()) {
    await expect(page.getByText(`${index} of 6 steps done`)).toBeVisible()
    await page.getByRole("button", { name: `Mark as done: ${step}` }).click()
  }

  await expect(page.getByText("6 of 6 steps done")).toBeVisible()
  await page.reload()
  await expect(page.getByText("6 of 6 steps done")).toBeVisible()
  await page.getByRole("button", { name: "Reopen: Try it" }).click()
  await expect(page.getByText("5 of 6 steps done")).toBeVisible()
})

test("the invitation link needs the application id", async ({
  page,
  account,
}) => {
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}/launch`)
  await expect(page.getByRole("link", { name: "Invite the bot" })).toBeHidden()
  await page.locator("#application-id").fill("not a number")
  await expect(page.getByRole("link", { name: "Invite the bot" })).toBeHidden()
  await page.locator("#application-id").fill("123456789012345678")
  await expect(
    page.getByRole("link", { name: "Invite the bot" }),
  ).toHaveAttribute("href", /client_id=123456789012345678&.*permissions=2048/)
})

test("choose a computer and a host", async ({ page, account }) => {
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}/launch`)

  await page.getByRole("tab", { name: "Windows" }).click()
  await expect(page.getByText("start.bat").first()).toBeVisible()
  await page.getByRole("tab", { name: /macOS/ }).click()
  await expect(page.getByText("start.sh").first()).toBeVisible()

  for (const host of ["Railway", "Render", "VPS", "Other"]) {
    const tab = page.getByRole("tab", { name: new RegExp(host, "i") })
    await tab.click()
    await expect(tab).toHaveAttribute("aria-selected", "true")
    await expect(
      page.getByRole("tabpanel").filter({ hasText: /\w{3}/ }).last(),
    ).toBeVisible()
    await capture(page, host.toLowerCase())
  }

  await page.getByText('I read "Used disallowed intents"').click()
  await capture(page, "help")
})

for (const [database, hosts] of [
  ["pg", 4],
  ["mysql2", 2],
] as const) {
  test(`the guide of a ${database} bot starts its database`, async ({
    page,
    account,
  }) => {
    const bot = await account.bot({ database })
    await page.goto(`/app/bots/${bot.id}/launch`)
    await expect(page.getByText("Docker Desktop").first()).toBeVisible()
    await expect(
      page.getByRole("tab", { name: /Railway|Render|VPS|Other/i }),
    ).toHaveCount(hosts)
  })
}

test("a bot without files has no guide", async ({ page, account }) => {
  const bot = await account.bot({}, [])
  const response = await page.goto(`/app/bots/${bot.id}/launch`)
  expect(response?.status()).toBe(404)
})
