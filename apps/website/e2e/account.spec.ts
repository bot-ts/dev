import {
  Account,
  expect,
  mockProviders,
  newIdentity,
  prisma,
  test,
} from "./fixtures"

test("link a second provider", async ({ page, context, account }) => {
  await account.link("discord")
  await mockProviders(context, newIdentity())
  await page.goto("/app")
  const navigation = page.getByRole("navigation", { name: "Application" })
  await navigation.getByRole("link", { name: "Account" }).click()
  await expect(
    navigation.getByRole("link", { name: "Account" }),
  ).toHaveAttribute("aria-current", "page")
  await expect(page.getByRole("button", { name: "Link Discord" })).toBeHidden()
  await page.getByRole("button", { name: "Link GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page).toHaveURL("/app/account")
  await expect(page.getByText("Linked", { exact: true })).toHaveCount(2)
  expect(await prisma.account.count({ where: { userId: account.id } })).toBe(2)
})

test("a provider account of someone else is not taken", async ({
  page,
  context,
  account,
}) => {
  const other = await Account.create("Eve")
  await mockProviders(context, await other.link("github"))
  await page.goto("/app/account")
  await page.getByRole("button", { name: "Link GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await page.waitForLoadState()
  expect(await prisma.account.count({ where: { userId: account.id } })).toBe(0)
  expect(await prisma.account.count({ where: { userId: other.id } })).toBe(1)
})

test("the API requires a session and refuses framing", async ({ request }) => {
  expect((await request.get("/app/api/jobs/unknown")).status()).toBe(401)
  const page = await request.get("/app", { maxRedirects: 0 })
  expect(page.headers()["x-frame-options"]).toBe("DENY")
})
