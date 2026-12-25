import type { Metadata } from "next"
import { portalAction, subscribeAction } from "@/app/app/actions"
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
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Billing" }

const date = (value: Date) => value.toISOString().slice(0, 10)

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).format(
    cents / 100,
  )

const kinds: Record<string, string> = {
  bot: "Bot creation",
  modification: "Bot modification",
  subscription: "Pro subscription",
}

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
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id } }),
  ])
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
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Billing</h1>

      {checkout === "success" && (
        <Alert>
          <AlertDescription>
            Thank you! Your subscription is active as soon as Stripe confirms
            it.
          </AlertDescription>
        </Alert>
      )}
      {error === "unavailable" && (
        <Alert variant="destructive">
          <AlertDescription>
            Payments are unavailable at the moment, try again later.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {subscription ? "Pro" : "Pay as you go"}
              <Badge>{subscription ? "5 € / month" : "1 € / action"}</Badge>
            </CardTitle>
            <CardDescription>
              {subscription
                ? `10 bots and 10 modifications per bot each month, then 1 € each. ${
                    subscription.cancelAtPeriodEnd ? "Ends" : "Renews"
                  } on ${date(subscription.currentPeriodEnd)}.`
                : "1 € per bot and 1 € per modification. Pro, at 5 € per month, includes 10 bots and 10 modifications per bot each month."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {!subscription && (
              <form action={subscribeAction}>
                <Button type="submit">Subscribe to Pro</Button>
              </form>
            )}
            {account.stripeCustomerId && (
              <form action={portalAction}>
                <Button type="submit" variant="outline">
                  Manage payments
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage this period</CardTitle>
            {subscription ? (
              <CardDescription>
                Since {date(subscription.currentPeriodStart)}
              </CardDescription>
            ) : (
              <CardDescription>
                Nothing is included without a subscription.
              </CardDescription>
            )}
          </CardHeader>
          {subscription && (
            <CardContent className="space-y-4">
              <Usage label="Bots created" {...quota.creations} />
              {modifications.map(({ bot, quota }) => (
                <Usage
                  key={bot.id}
                  label={`Modifications of ${bot.name}`}
                  {...quota.modifications}
                />
              ))}
            </CardContent>
          )}
        </Card>
      </div>

      <section aria-labelledby="payments">
        <h2 id="payments" className="mb-3 text-xl font-bold">
          Payment history
        </h2>
        {payments.length === 0 ? (
          <p className="text-muted-foreground">No payment yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{date(payment.createdAt)}</TableCell>
                  <TableCell>{kinds[payment.kind] ?? payment.kind}</TableCell>
                  <TableCell className="text-right">
                    {money(payment.amount, payment.currency)}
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
