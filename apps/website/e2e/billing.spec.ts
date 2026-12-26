import { control, expect, prisma, subscribeToPro, test } from "./fixtures"

test("subscribe to Pro, then cancel in the portal", async ({
  page,
  account,
}) => {
  await account.bot()
  await page.goto("/app/billing")
  await expect(
    page.getByText("Nothing is included without a subscription."),
  ).toBeVisible()
  await subscribeToPro(page)
  await expect(page.getByText("price_pro")).toBeVisible()
  await page.getByRole("button", { name: "Pay" }).click()

  await expect(page.getByText("Thank you!")).toBeVisible()
  await expect(page.getByText(/Renews on/)).toBeVisible()
  await expect(page.getByText("Modifications of poll-bot")).toBeVisible()
  await expect(page.getByText("Pro subscription")).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Subscribe to Pro" }),
  ).toBeHidden()

  await page.getByRole("button", { name: "Manage payments" }).click()
  await page.getByRole("button", { name: "Cancel subscription" }).click()
  await expect(page).toHaveURL(/\/app\/billing/)
  await expect(page.getByText(/Ends on/)).toBeVisible()
})

test("leaving the subscription checkout changes nothing", async ({
  page,
  account: _,
}) => {
  await page.goto("/app/billing")
  await subscribeToPro(page)
  await page.getByRole("link", { name: "Cancel" }).click()
  await expect(page).toHaveURL(/\/app\/billing/)
  await expect(
    page.getByRole("button", { name: "Subscribe to Pro" }),
  ).toBeVisible()
})

test("Stripe being down is told", async ({ page, account }) => {
  await control("/stripe/failing", { userId: account.id })
  await page.goto("/app/billing")
  await subscribeToPro(page)
  await expect(
    page.getByText("Payments are unavailable at the moment"),
  ).toBeVisible()
})

test("a customer unknown to Stripe is created again", async ({
  page,
  account,
}) => {
  await prisma.user.update({
    where: { id: account.id },
    data: { stripeCustomerId: `cus_test_mode_${account.id}` },
  })
  await page.goto("/app/billing")
  await subscribeToPro(page)
  await expect(page.getByText("price_pro")).toBeVisible()
  await page.getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("Thank you!")).toBeVisible()
})

test("an ended subscription includes nothing", async ({ page, account }) => {
  await account.subscribe({ status: "canceled" })
  await page.goto("/app/billing")
  await expect(
    page.getByText("Nothing is included without a subscription."),
  ).toBeVisible()
})
