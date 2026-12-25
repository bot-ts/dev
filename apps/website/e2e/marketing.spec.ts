import { expect, test } from "./fixtures"

test("the landing page leads to the docs, the prices and the app", async ({
  page,
}) => {
  await page.goto("/")
  await expect(
    page.getByRole("heading", { level: 1, name: /teaches your bot/ }),
  ).toBeVisible()
  await expect(page.locator("#pricing")).toContainText("5 €")
  await expect(page.locator("#faq")).toBeVisible()

  const main = page.getByRole("main")
  await expect(
    main.getByRole("link", { name: "Create from a prompt" }).first(),
  ).toHaveAttribute("href", "/app")
  await main.getByRole("link", { name: "Get started" }).first().click()
  await expect(page).toHaveURL("/docs/installation")
})

test("a visitor who wants a bot is asked to sign in", async ({ page }) => {
  await page.goto("/")
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Create a bot" })
    .click()
  await expect(page).toHaveURL("/signin?callbackUrl=%2Fapp")
})

test("the docs are searched with the keyboard", async ({ page }) => {
  await page.goto("/docs")
  await expect(page.getByRole("button", { name: /Search docs/ })).toBeVisible()
  const search = page.getByLabel("Search docs", { exact: true })

  // the shortcut works once the page is hydrated
  await expect(async () => {
    await page.keyboard.press("Control+k")
    await expect(search).toBeVisible({ timeout: 1000 })
  }).toPass()

  await search.fill("zzzzqqqq")
  await expect(page.getByText("No results.")).toBeVisible()
  await search.fill("installation")
  await expect(page.getByText("No results.")).toBeHidden()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/docs\/.+/)
})

test("unknown pages answer 404", async ({ page }) => {
  for (const url of ["/nothing-here", "/docs/nothing-here"]) {
    expect((await page.goto(url))?.status()).toBe(404)
  }
})
