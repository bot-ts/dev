import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures"

const expectNoOverflow = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
    page.url(),
  ).toBeLessThanOrEqual(0)

test("the menu of the landing page", async ({ page }) => {
  await page.goto("/")
  await expectNoOverflow(page)
  await page.getByRole("button", { name: "Open the menu" }).click()
  await page.getByRole("dialog").getByRole("link", { name: /Docs/i }).click()
  await expect(page).toHaveURL(/\/docs/)
  await expectNoOverflow(page)
})

test("the pages of the app fit the screen", async ({ page, account }) => {
  await account.subscribe()
  const bot = await account.bot()
  for (const url of [
    "/app",
    "/app/billing",
    "/app/account",
    `/app/bots/${bot.id}`,
    `/app/bots/${bot.id}/launch`,
  ]) {
    await page.goto(url)
    await expectNoOverflow(page)
  }
  await page.screenshot({
    path: "e2e/results/launch-guide/mobile.png",
    fullPage: true,
  })
})

test("choose a file in the sheet", async ({ page, account }) => {
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page
    .getByRole("button", { name: /Choose a file|package\.json|README|src\// })
    .first()
    .click()
  await page
    .getByRole("dialog")
    .locator('a[href*="file=src%2Fslash%2Fpoll.ts"]')
    .click()
  await expect(page.getByText("Create a poll")).toBeVisible()
})

test("the public pages fit the screen", async ({ page }) => {
  for (const url of [
    "/",
    "/fr",
    "/de",
    "/pricing",
    "/bots",
    "/bots/poll-bot",
  ]) {
    await page.goto(url)
    await expectNoOverflow(page)
  }
})
