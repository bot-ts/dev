import {
  type Account,
  control,
  expect,
  prisma,
  subscribeToPro,
  test,
} from "./fixtures"

const orderOf = (account: Account) =>
  prisma.payment.findFirstOrThrow({ where: { userId: account.id } })

const refundsOf = async (reference: string) =>
  (await control<{ count: number }>(`/stripe/refunds/${reference}`)).count

test("withdraw from Pro, with a receipt by email", async ({
  page,
  account,
}) => {
  await page.goto("/app/billing")
  await subscribeToPro(page)
  await page.getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("Thank you!")).toBeVisible()

  await account.job({ status: "done", billing: "subscription" })
  await page.goto("/app/billing")
  await page.getByRole("link", { name: "Withdraw from contract here" }).click()
  await expect(page.getByText("€4.00 will be refunded")).toBeVisible()
  await expect(
    page.getByText("The Pro subscription ends at once."),
  ).toBeVisible()
  const email = `${account.id}@example.com`
  await page.getByLabel("Full name").fill("Ada Lovelace")
  await page.getByLabel("Email for the receipt").fill(email)
  await page.getByRole("button", { name: "Confirm withdrawal" }).click()

  await expect(
    page.getByRole("heading", { name: "We received your withdrawal" }),
  ).toBeVisible()
  await expect(page.getByText("The refund is on its way.")).toBeVisible()
  await expect(page.getByText(`was sent to ${email}`)).toBeVisible()

  const { id, reference, consentAt, locale } = await orderOf(account)
  expect(consentAt).toBeTruthy()
  expect(locale).toBe("en")
  expect(await refundsOf(reference)).toBe(1)
  const [sent] = await control<{ textContent: string }[]>(`/emails/${email}`)
  expect(sent.textContent).toContain("Ada Lovelace")
  expect(sent.textContent).toContain(reference)
  expect(sent.textContent).toContain("€4.00 is refunded")
  const download = await page.request.get(`/app/api/withdrawals/${id}`)
  expect(download.headers()["content-disposition"]).toContain("attachment")
  expect(await download.text()).toBe(sent.textContent)

  await page.goto("/app/billing")
  await expect(
    page.getByRole("link", { name: "Refunded: €4.00" }),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Subscribe to Pro" }),
  ).toBeVisible()
})

test("a refund refused by Stripe is made later", async ({ page, account }) => {
  await page.goto("/app/billing")
  await subscribeToPro(page)
  await page.getByRole("button", { name: "Pay" }).click()
  await expect(page.getByText("Thank you!")).toBeVisible()
  const { id, reference } = await orderOf(account)

  await control("/stripe/failing", { userId: account.id })
  await page.goto(`/app/withdraw/${id}`)
  await page.getByLabel("Email for the receipt").fill("later@example.com")
  await page.getByRole("button", { name: "Confirm withdrawal" }).click()
  await expect(page.getByText("The refund could not start yet.")).toBeVisible()

  await control("/stripe/failing", { userId: account.id, recovered: true })
  await page.goto("/app/billing")
  await expect
    .poll(async () => (await orderOf(account)).refundedAt)
    .toBeTruthy()
  expect(await refundsOf(reference)).toBe(1)
})

test("only recent orders of the user can be withdrawn", async ({
  page,
  account,
}) => {
  const payment = (userId: string, days: number, kind = "bot") =>
    prisma.payment.create({
      data: {
        userId,
        kind,
        amount: 100,
        currency: "eur",
        reference: `cs_${crypto.randomUUID()}`,
        createdAt: new Date(Date.now() - days * 86_400_000),
      },
    })
  const old = await payment(account.id, 30)
  await payment(account.id, 1, "renewal")
  const other = await prisma.user.create({ data: { name: "Eve" } })
  const foreign = await payment(other.id, 1)

  await page.goto("/app/withdraw")
  await expect(
    page.getByText("You have no order to withdraw from."),
  ).toBeVisible()
  for (const { id } of [old, foreign]) {
    await page.goto(`/app/withdraw/${id}`)
    await expect(
      page.getByRole("button", { name: "Confirm withdrawal" }),
    ).toBeHidden()
  }
})
