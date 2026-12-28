import { Account, APP_URL, expect, prisma, test } from "./fixtures"
import { ADMIN_ID } from "./support/env"

test("the dashboard does not exist for the other users", async ({
  page,
  account,
}) => {
  await account.link("github")
  await page.goto("/app")
  await expect(
    page.getByRole("link", { name: "Admin", exact: true }),
  ).toHaveCount(0)
  const response = await page.goto("/app/admin")
  expect(response?.status()).toBe(404)
  await expect(page.getByText("Tableau de bord")).toHaveCount(0)
})

test("a visitor is sent to the sign in", async ({ page }) => {
  await page.goto("/app/admin")
  await expect(page).toHaveURL(/\/signin/)
})

test("the owner reads the state, the revenue and the data", async ({
  page,
  context,
}) => {
  await prisma.user.deleteMany({
    where: { accounts: { some: { providerAccountId: ADMIN_ID } } },
  })
  const owner = await Account.create("Owner")
  await owner.link("github", { id: ADMIN_ID, name: "owner", email: "" })
  await owner.signIn(context)
  await owner.bot({ name: "admin-bot" })

  await page.goto("/app")
  await page.getByRole("link", { name: "Admin", exact: true }).click()
  await expect(
    page.getByRole("heading", { name: "Tableau de bord" }),
  ).toBeVisible()
  await expect(page.getByText("Répond, mode test")).toBeVisible()
  await expect(page.getByText("4,67 €").first()).toBeVisible()

  await page.getByRole("slider", { name: "Encaissements par jour" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByText(/^1 \S+ : /)).toBeVisible()

  await page.getByRole("tab", { name: "Bots" }).click()
  await expect(page.getByRole("cell", { name: "admin-bot" })).toBeVisible()

  await page.getByRole("link", { name: "Mois précédent" }).click()
  await expect(page).toHaveURL(/month=20\d\d-\d\d/)
  await expect(page.getByRole("link", { name: "Mois suivant" })).toBeVisible()
  await expect(page.locator("main form")).toHaveCount(0)
})

test("a visit adds one to the totals", async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari/537.36",
  })
  const page = await context.newPage()
  const views = async () =>
    (
      await prisma.siteStat.findFirst({
        where: { kind: "page", name: "/docs/usage/cloud" },
      })
    )?.count ?? 0
  const before = await views()
  const counted = page.waitForResponse("**/api/visit")
  await page.goto(`${APP_URL}/docs/usage/cloud`)
  expect((await counted).status()).toBe(204)

  await expect.poll(views).toBe(before + 1)
  expect(await context.cookies()).toEqual([])

  const refused = await context.request.post(`${APP_URL}/api/visit`, {
    data: { path: "/unknown", source: "" },
    headers: { Origin: APP_URL },
  })
  expect(refused.status()).toBe(204)
  expect(await prisma.siteStat.count({ where: { name: "/unknown" } })).toBe(0)
  await context.close()
})
