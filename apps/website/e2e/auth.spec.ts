import {
  Account,
  expect,
  mockProviders,
  newIdentity,
  prisma,
  test,
} from "./fixtures"

test("the pages of the app require a session", async ({ page }) => {
  for (const url of ["/app", "/app/billing", "/app/bots/unknown/launch"]) {
    await page.goto(url)
    await expect(page).toHaveURL(
      `/signin?callbackUrl=${encodeURIComponent(url)}`,
    )
  }
})

for (const provider of ["Discord", "GitHub"] as const) {
  test(`sign up with ${provider}, come back to the page, sign out`, async ({
    page,
    context,
  }) => {
    const identity = newIdentity()
    await mockProviders(context, identity)
    await page.goto("/app/billing")
    await page.getByRole("button", { name: `with ${provider}` }).click()
    await page.getByRole("link", { name: "Authorize" }).click()
    await expect(page).toHaveURL("/app/billing")
    expect(
      await prisma.account.count({
        where: {
          provider: provider.toLowerCase(),
          providerAccountId: identity.id,
        },
      }),
    ).toBe(1)

    await page.getByRole("button", { name: "Sign out" }).click()
    await expect(page).toHaveURL("/")
    await page.goto("/app")
    await expect(page).toHaveURL(/\/signin/)
  })
}

test("signing in again finds the same user", async ({ page, context }) => {
  const account = await Account.create()
  await mockProviders(context, await account.link("discord"))
  const bot = await account.bot({ name: "already-mine" })
  await page.goto("/signin")
  await page.getByRole("button", { name: "with Discord" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page).toHaveURL("/app")
  await expect(page.getByRole("link", { name: bot.name })).toBeVisible()
})

test("refusing the consent shows an error", async ({ page, context }) => {
  await mockProviders(context, newIdentity())
  await page.goto("/signin")
  await page.getByRole("button", { name: "with Discord" }).click()
  await page.getByRole("link", { name: "Refuse" }).click()
  await expect(
    page.getByText("Sign in failed, please try again."),
  ).toBeVisible()
})

test("an email used with another provider is refused", async ({
  page,
  context,
}) => {
  const identity = newIdentity()
  const user = await prisma.user.create({ data: { email: identity.email } })
  await new Account(user.id, "").link("discord", newIdentity())
  await mockProviders(context, identity)
  await page.goto("/signin")
  await page.getByRole("button", { name: "with GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(
    page.getByText("An account already exists with this email."),
  ).toBeVisible()
})

test("the return address stays on the site", async ({ page, context }) => {
  await mockProviders(context, newIdentity())
  await page.goto("/signin?callbackUrl=//evil.example")
  await page.getByRole("button", { name: "with Discord" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page).toHaveURL("/app")
})
