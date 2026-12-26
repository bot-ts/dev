import {
  Account,
  control,
  expect,
  hydrated,
  mockProviders,
  newIdentity,
  prisma,
  test,
} from "./fixtures"

interface Repository {
  private: boolean
  files: Record<string, string>
}

test("link GitHub, then push the bot twice", async ({
  page,
  context,
  account,
}) => {
  const identity = newIdentity("octo")
  await mockProviders(context, identity)
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByRole("button", { name: "Link GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page).toHaveURL(`/app/bots/${bot.id}`)
  await expect(page.getByLabel("Repository name")).toBeVisible()
  await hydrated(page)

  await page.getByLabel("Repository name").fill("my-poll-bot")
  await page.getByRole("button", { name: "Push to GitHub" }).click()
  const name = `${identity.name}/my-poll-bot`
  await expect(page.getByText(`Pushed to ${name}`)).toBeVisible()
  await expect(page.getByRole("link", { name })).toHaveAttribute(
    "href",
    `https://github.com/${name}`,
  )

  const repository = await control<Repository>(`/github/${name}`)
  expect(repository.private).toBe(true)
  expect(Object.keys(repository.files)).toContain("src/slash/poll.ts")
  expect(Object.keys(repository.files)).not.toContain(".env")

  await page.reload()
  await page.getByRole("button", { name: "Push to GitHub" }).click()
  await expect(page.getByText(`Pushed to ${name}`)).toBeVisible()
})

test("signing in with GitHub does not open the repositories", async ({
  page,
  context,
}) => {
  const identity = newIdentity("octo")
  await mockProviders(context, identity)
  const scopes: (string | null)[] = []
  page.on("request", (request) => {
    const url = new URL(request.url())
    if (url.pathname === "/login/oauth/authorize") {
      scopes.push(url.searchParams.get("scope"))
    }
  })
  await page.goto("/signin")
  await page.getByRole("button", { name: "with GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page).toHaveURL("/app")
  const saved = await prisma.account.findFirstOrThrow({
    where: { providerAccountId: identity.id },
  })
  expect(saved.access_token).toBeNull()

  const bot = await new Account(saved.userId, "").bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByRole("button", { name: "Link GitHub" }).click()
  await page.getByRole("link", { name: "Authorize" }).click()
  await expect(page.getByLabel("Repository name")).toBeVisible()
  expect(scopes).toEqual(["read:user user:email", "read:user user:email repo"])
})

test("an existing repository needs a confirmation", async ({
  page,
  account,
}) => {
  const { name: login } = await account.link("github")
  const name = `${login}/taken`
  await control(`/github/${name}`, { files: { "notes.txt": "mine" } })
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByLabel("Repository name").fill("taken")
  await page.getByRole("button", { name: "Push to GitHub" }).click()
  await expect(page.getByText("already exists and is not empty")).toBeVisible()
  expect(
    Object.keys((await control<Repository>(`/github/${name}`)).files),
  ).toEqual(["notes.txt"])

  await page.getByRole("button", { name: "Commit on top of it" }).click()
  await expect(page.getByText(`Pushed to ${name}`)).toBeVisible()
  expect(
    Object.keys((await control<Repository>(`/github/${name}`)).files),
  ).toContain("src/slash/poll.ts")
})

test("an expired authorization is told", async ({ page, account }) => {
  await account.link("github", { ...newIdentity(), expired: true })
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByRole("button", { name: "Push to GitHub" }).click()
  await expect(
    page.getByText("Your GitHub authorization expired"),
  ).toBeVisible()
  await expect(page.getByRole("button", { name: "Link GitHub" })).toBeVisible()
})
