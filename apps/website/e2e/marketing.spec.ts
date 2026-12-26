import { assistantCopies } from "@/lib/assistant/copy"
import { legalPages } from "@/lib/legal"
import { copies, sitePages } from "@/lib/marketing"
import { madeWith } from "@/lib/marketing/madeWith"
import { useCases } from "@/lib/marketing/useCases"
import { expect, test } from "./fixtures"

test("the landing page leads to the docs and the prices", async ({ page }) => {
  await page.goto("/")
  await expect(
    page.getByRole("heading", { level: 1, name: copies.en.pages.home.heading }),
  ).toBeVisible()
  await expect(page.locator("#pricing")).toContainText("5 €")
  await expect(page.locator("#faq")).toBeVisible()

  await page
    .getByRole("main")
    .getByRole("link", { name: "Get started" })
    .first()
    .click()
  await expect(page).toHaveURL("/docs/installation")
})

test("every localized page has its own title, canonical and languages", async ({
  request,
}) => {
  const titles = new Set<string>()

  for (const { path, locale, page } of sitePages) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    expect(new URL(canonical ?? "").pathname, path).toBe(path)
    expect(html.match(/<link rel="alternate" hrefLang="/gi), path).toHaveLength(
      6,
    )
    expect(html.match(/<h1/g), path).toHaveLength(1)
    expect(html).toContain(`lang="${locale}"`)
    if (page !== "bots") expect(html).toContain("application/ld+json")
    titles.add(html.match(/<title>([^<]+)/)?.[1] ?? "")
  }

  expect(titles.size).toBe(sitePages.length)
})

test("the public files list the new pages", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text()
  const llms = await (await request.get("/llms.txt")).text()

  for (const { slug } of Object.values(useCases.en)) {
    expect(llms).toContain(`/bots/${slug})`)
  }
  for (const { path } of sitePages) expect(sitemap).toContain(`${path}<`)
})

test("the home page lists bots made with bot.ts", async ({ page }) => {
  for (const { path, locale } of sitePages.filter(
    ({ page }) => page === "home",
  )) {
    await page.goto(path)
    const section = page.locator("#made-with")
    await expect(section.getByRole("heading")).toHaveText(
      copies[locale].madeWith.title,
    )
    for (const { repo } of madeWith) {
      await expect(
        section.locator(`a[href="https://github.com/${repo}"]`),
      ).toBeVisible()
    }
  }
})

test("the film only contacts YouTube once opened", async ({ page }) => {
  const calls: string[] = []
  await page.route(/youtube|ytimg|googlevideo/, (route) => {
    calls.push(route.request().url())
    return route.fulfill({ contentType: "text/html", body: "film" })
  })
  await page.goto("/fr")
  const open = page.getByRole("button", { name: copies.fr.film.watch })
  await open.scrollIntoViewIfNeeded()
  await expect(open).toBeVisible()
  expect(calls).toHaveLength(0)

  await open.click()
  await expect(
    page.getByRole("dialog").getByTitle(copies.fr.film.title),
  ).toBeVisible()
  await expect.poll(() => calls.length).toBeGreaterThan(0)

  await page.keyboard.press("Escape")
  await expect(page.locator("iframe")).toHaveCount(0)
  await expect(open).toBeFocused()
})

test("the visitor changes the language", async ({ page }) => {
  await page.goto("/")
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Français" })
    .click()
  await expect(page).toHaveURL("/fr")
  await expect(
    page.getByRole("heading", { level: 1, name: copies.fr.pages.home.heading }),
  ).toBeVisible()
})

test("a bot idea is edited and followed to the app", async ({
  page,
  account,
}) => {
  await account.subscribe()
  await page.goto("/bots/ticket-bot")
  const composer = page.getByRole("main").getByRole("textbox").first()
  await expect(composer).toHaveValue(useCases.en.ticket.prompt)

  const idea = "A ticket bot for my bakery, with a croissant on each button."
  await expect(async () => {
    await composer.fill(idea)
    await composer.press("Tab")
    await page
      .getByRole("main")
      .locator("form button[type=submit]")
      .first()
      .click()
    await expect(page).toHaveURL(/\/app/, { timeout: 5000 })
  }).toPass()
  await expect(page.getByRole("textbox").first()).toHaveValue(idea)
})

test("the mascot answers once its notice is accepted", async ({ page }) => {
  const copy = assistantCopies.en
  await page.goto("/")
  const dialog = page.getByRole("dialog", { name: "Bit" })

  await expect(async () => {
    await page.getByRole("button", { name: copy.open }).click()
    await expect(dialog).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(dialog).toContainText(copy.notice[0])
  await expect(dialog.getByRole("textbox")).toHaveCount(0)

  await dialog.getByRole("button", { name: copy.accept }).click()
  const input = dialog.getByRole("textbox", { name: copy.label })
  await expect(input).toBeFocused()
  await expect(dialog).toContainText(copy.reminder)
  await input.fill("How do I start?")
  await input.press("Enter")
  await expect(dialog.getByRole("log")).toContainText("You asked")
  await expect(
    dialog.getByRole("link", { name: "installation" }),
  ).toHaveAttribute("href", "/docs/installation")

  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(page.getByRole("button", { name: copy.open })).toBeFocused()

  await page.reload()
  await expect(async () => {
    await page.getByRole("button", { name: copy.open }).click()
    await expect(dialog.getByRole("textbox")).toBeVisible({ timeout: 1000 })
  }).toPass()
})

test("the assistant refuses a question without the notice", async ({
  request,
  baseURL,
}) => {
  const response = await request.post("/api/assistant", {
    headers: { origin: baseURL ?? "" },
    data: { messages: [{ role: "user", content: "Hello" }] },
  })
  expect(response.status()).toBe(400)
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
  for (const url of [
    "/nothing-here",
    "/docs/nothing-here",
    "/bots/nope",
    "/fr/nope",
  ]) {
    expect((await page.goto(url))?.status()).toBe(404)
  }
})

test("the footer leads to the legal pages, in French and in English", async ({
  page,
}) => {
  await page.goto("/fr")
  await page.getByRole("link", { name: "Mentions légales" }).click()
  await expect(page).toHaveURL("/fr/mentions-legales")
  await expect(page.getByText("979 392 164 00013")).toBeVisible()
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "English" })
    .click()
  await expect(page).toHaveURL("/legal/notice")

  for (const { path } of legalPages) {
    expect((await page.goto(path))?.status(), path).toBe(200)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
})
