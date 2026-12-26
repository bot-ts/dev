import { translator } from "@/lib/i18n"
import { copies, pathOf } from "@/lib/marketing"
import { useCases } from "@/lib/marketing/useCases"
import { expect, test } from "./fixtures"

test("the app follows the language of the browser", async ({ browser }) => {
  const context = await browser.newContext({ locale: "de-DE" })
  const page = await context.newPage()
  await page.goto("/signin")
  await expect(page.locator('[lang="de"]').first()).toBeVisible()
  await context.close()
})

test("the language chosen in the app is kept", async ({ page, account }) => {
  expect(account.id).toBeTruthy()
  const t = translator("fr")

  await page.goto("/app/billing")
  await page.getByRole("button", { name: "Language" }).click()
  await page.getByRole("menuitemradio", { name: copies.fr.name }).click()
  await expect(page.locator('[lang="fr"]').first()).toBeVisible()
  await expect(
    page.getByRole("button", { name: t("Language"), exact: true }),
  ).toBeVisible()

  for (const path of ["/app", "/app/account", "/app/billing"]) {
    await page.goto(path)
    await expect(page.locator('[lang="fr"]').first()).toBeVisible()
  }
})

test("the language of the site is the one of the app", async ({
  page,
  account,
}) => {
  expect(account.id).toBeTruthy()
  await page.goto("/pricing")
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: copies.es.name })
    .click()
  await expect(page).toHaveURL(pathOf("es", "pricing"))
  await page.goto("/app")
  await expect(page.locator('[lang="es"]').first()).toBeVisible()
})

test("a localized idea fills the composer", async ({ page }) => {
  await page.goto(pathOf("fr", "bots"))
  const { heading, prompt } = useCases.fr.ticket
  await page.locator(`main a[href="${pathOf("fr", "bots/ticket")}"]`).click()
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
  await expect(page.getByRole("main").getByRole("textbox").first()).toHaveValue(
    prompt,
  )
})

test("a missing page speaks the language of its address", async ({ page }) => {
  await page.goto("/fr/nope")
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Cette page n’existe pas",
  )
})
