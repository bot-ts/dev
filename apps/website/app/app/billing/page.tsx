import type { Metadata } from "next"
import Link from "next/link"
import { after } from "next/server"
import { portalAction, subscribeAction } from "@/app/app/actions"
import { ConsentCheckbox } from "@/components/app/ConsentCheckbox"
import { LegalConsent } from "@/components/site/LegalConsent"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { findActiveSubscription, getQuota } from "@/lib/billing/quota"
import { money, paymentLabel } from "@/lib/billing/receipt"
import { refundPayment } from "@/lib/billing/stripe"
import { canWithdraw, settleWithdrawals } from "@/lib/billing/withdrawal"
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Billing") }
}

const date = (value: Date, locale: string) =>
  locale === "en"
    ? value.toISOString().slice(0, 10)
    : new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(value)

function Usage({
  label,
  used,
  included,
}: {
  label: string
  used: number
  included: number
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-2 text-sm">
        <span className="truncate">{label}</span>
        <span className="shrink-0 text-muted-foreground">
          {used} / {included}
        </span>
      </div>
      <Progress value={(used / included) * 100} aria-label={label} />
    </div>
  )
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; error?: string }>
}) {
  const { checkout, error } = await searchParams
  const t = await getTranslate()
  const locale = await getLocale()
  const user = await requireUser("/app/billing")
  const [subscription, quota, bots, payments, account] = await Promise.all([
    findActiveSubscription(prisma, user.id),
    getQuota(prisma, user.id),
    prisma.bot.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 50,
    }),
    prisma.payment.findMany({
      where: { userId: user.id },
      include: { withdrawal: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id } }),
  ])

  // a refund which failed is tried again
  if (payments.some((payment) => payment.withdrawal && !payment.refundedAt)) {
    after(() =>
      settleWithdrawals(prisma, { userId: user.id }, { refund: refundPayment }),
    )
  }

  const modifications = subscription
    ? await Promise.all(
        bots.map(async (bot) => ({
          bot,
          quota: await getQuota(prisma, user.id, bot.id),
        })),
      )
    : []

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {t("Billing")}
      </h1>

      {checkout === "success" && (
        <Alert>
          <AlertDescription>
            {t(
              "Thank you! Your subscription is active as soon as Stripe confirms it.",
            )}
          </AlertDescription>
        </Alert>
      )}
      {error === "unavailable" && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("Payments are unavailable at the moment, try again later.")}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {subscription ? "Pro" : t("Pay as you go")}
              <Badge>
                {subscription ? t("5 € / month") : t("1 € / action")}
              </Badge>
            </CardTitle>
            <CardDescription>
              {subscription
                ? t(
                    subscription.cancelAtPeriodEnd
                      ? "10 bots and 10 modifications per bot each month, then 1 € each. Ends on {date}."
                      : "10 bots and 10 modifications per bot each month, then 1 € each. Renews on {date}.",
                    { date: date(subscription.currentPeriodEnd, locale) },
                  )
                : t(
                    "1 € per bot and 1 € per modification. Pro, at 5 € per month, includes 10 bots and 10 modifications per bot each month.",
                  )}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {!subscription && (
              <form action={subscribeAction} className="w-full space-y-4">
                <ConsentCheckbox kind="subscription" />
                <Button type="submit">{t("Subscribe to Pro")}</Button>
              </form>
            )}
            {account.stripeCustomerId && (
              <form action={portalAction}>
                <Button type="submit" variant="outline">
                  {t("Manage payments")}
                </Button>
              </form>
            )}
            {!subscription && <LegalConsent locale={locale} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Usage this period")}</CardTitle>
            {subscription ? (
              <CardDescription>
                {t("Since {date}", {
                  date: date(subscription.currentPeriodStart, locale),
                })}
              </CardDescription>
            ) : (
              <CardDescription>
                {t("Nothing is included without a subscription.")}
              </CardDescription>
            )}
          </CardHeader>
          {subscription && (
            <CardContent className="space-y-4">
              <Usage label={t("Bots created")} {...quota.creations} />
              {modifications.map(({ bot, quota }) => (
                <Usage
                  key={bot.id}
                  label={t("Modifications of {name}", { name: bot.name })}
                  {...quota.modifications}
                />
              ))}
            </CardContent>
          )}
        </Card>
      </div>

      <section aria-labelledby="payments">
        <h2 id="payments" className="mb-3 text-xl font-bold">
          {t("Payment history")}
        </h2>
        {payments.length === 0 ? (
          <p className="text-muted-foreground">{t("No payment yet.")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Date")}</TableHead>
                <TableHead>{t("Description")}</TableHead>
                <TableHead className="text-right">{t("Amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{date(payment.createdAt, locale)}</TableCell>
                  <TableCell>
                    <p>{paymentLabel(payment, t)}</p>
                    {payment.kind !== "renewal" && (
                      <a
                        href={`/app/api/orders/${payment.id}`}
                        download
                        className="mr-4 text-muted-foreground underline underline-offset-4"
                      >
                        {t("Confirmation")}
                      </a>
                    )}
                    {payment.withdrawal ? (
                      <Link
                        href={`/app/withdraw/${payment.id}`}
                        className="text-muted-foreground underline underline-offset-4"
                      >
                        {payment.refundedAt
                          ? t("Refunded: {amount}", {
                              amount: money(
                                payment.refundedAmount ?? payment.amount,
                                payment.currency,
                                locale,
                              ),
                            })
                          : t("Refund in progress")}
                      </Link>
                    ) : (
                      canWithdraw(payment) && (
                        <Link
                          href={`/app/withdraw/${payment.id}`}
                          className="underline underline-offset-4"
                        >
                          {t("Withdraw from contract here")}
                        </Link>
                      )
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {money(payment.amount, payment.currency, locale)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  )
}
