import { readFile } from "node:fs/promises"
import JSZip from "jszip"
import {
  Account,
  expect,
  generatedFiles,
  payJob,
  postApi,
  prisma,
  test,
} from "./fixtures"

test("browse the files and download the project", async ({ page, account }) => {
  const bot = await account.bot()
  await page.goto("/app")
  await page.getByRole("link", { name: "poll-bot" }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: "poll-bot" }),
  ).toBeVisible()
  await page.locator('a[href*="file=src%2Fslash%2Fpoll.ts"]').first().click()
  await expect(page.getByText("Create a poll")).toBeVisible()

  const download = page.waitForEvent("download")
  await page.getByRole("link", { name: "Download zip" }).click()
  const zip = await JSZip.loadAsync(
    await readFile(await (await download).path()),
  )
  const names = Object.keys(zip.files)
  for (const file of ["src/slash/poll.ts", "start.bat", "start.sh"]) {
    expect(names).toContain(`${bot.name}/${file}`)
  }
})

test("modify a bot with a payment", async ({ page, account }) => {
  const bot = await account.bot({}, generatedFiles())
  await page.goto(`/app/bots/${bot.id}`)
  await page.locator("#modification").fill("Add a leaderboard")
  await page.getByRole("button", { name: "Apply" }).click()
  await payJob(page)
  await expect(page.getByText("price_modification")).toBeVisible()
  await page.getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("Added a leaderboard command.")).toBeVisible({
    timeout: 60_000,
  })
  await expect(
    page.getByRole("link", { name: "Update your bot" }),
  ).toBeVisible()
  await page.goto(`/app/bots/${bot.id}?file=src/slash/leaderboard.ts`)
  await expect(page.getByText("Added a leaderboard command.")).toBeVisible()
  expect(
    await prisma.botFile.count({
      where: { botId: bot.id, path: "src/slash/leaderboard.ts" },
    }),
  ).toBe(1)
})

test("modify a bot with Pro", async ({ page, account }) => {
  await account.subscribe()
  const bot = await account.bot({}, generatedFiles())
  await page.goto(`/app/bots/${bot.id}`)
  await page.locator("#modification").fill("Add a leaderboard")
  await page.getByRole("button", { name: "Apply" }).click()
  await expect(page).toHaveURL(/\/app\/jobs\//)
  await expect(page.getByText("Added a leaderboard command.")).toBeVisible({
    timeout: 60_000,
  })
})

test("a bot being modified is neither modified nor deleted", async ({
  page,
  account,
}) => {
  const bot = await account.bot()
  await account.job({ type: "modify", botId: bot.id, status: "running" })
  await page.goto(`/app/bots/${bot.id}`)
  await page.locator("#modification").fill("Add a leaderboard")
  await page.getByRole("button", { name: "Apply" }).click()
  await expect(
    page.getByText("A modification of this bot is already in progress"),
  ).toBeVisible()

  await page.getByRole("button", { name: "Delete" }).click()
  await page
    .getByRole("alertdialog")
    .or(page.getByRole("dialog"))
    .getByRole("button", { name: "Delete" })
    .click()
  await expect(
    page.getByText("Wait for the running modification"),
  ).toBeVisible()
  expect(await prisma.bot.count({ where: { id: bot.id } })).toBe(1)
})

test("delete a bot after a confirmation", async ({ page, account }) => {
  const bot = await account.bot()
  await page.goto(`/app/bots/${bot.id}`)
  await page.getByRole("button", { name: "Delete" }).click()
  const dialog = page.getByRole("alertdialog").or(page.getByRole("dialog"))
  await expect(dialog).toContainText("Delete poll-bot?")
  await dialog.getByRole("button", { name: "Delete" }).click()
  await expect(page).toHaveURL("/app")
  await expect(page.getByText("No bot yet")).toBeVisible()
})

test("the bots and jobs of others are not reachable", async ({
  page,
  account,
}) => {
  const other = await Account.create("Eve")
  const bot = await other.bot()
  const job = await other.job({ paidAt: new Date() })

  for (const url of [
    `/app/bots/${bot.id}`,
    `/app/bots/${bot.id}/launch`,
    `/app/jobs/${job.id}`,
  ]) {
    expect((await page.goto(url))?.status(), url).toBe(404)
  }

  for (const url of [
    `/app/api/bots/${bot.id}/zip`,
    `/app/api/bots/${bot.id}/status`,
    `/app/api/jobs/${job.id}`,
  ]) {
    expect((await page.request.get(url)).status(), url).toBe(404)
  }

  const modification = await postApi(page, "/app/api/jobs", {
    type: "modify",
    botId: bot.id,
    prompt: "Add a leaderboard",
  })
  expect(modification.status()).toBe(404)
  expect(
    (await postApi(page, `/app/api/jobs/${job.id}/retry`)).ok(),
  ).toBeFalsy()
  expect(await prisma.job.count({ where: { userId: account.id } })).toBe(0)
})
