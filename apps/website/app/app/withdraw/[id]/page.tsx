import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { withdrawAction } from "@/app/app/actions"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { money, paymentLabel } from "@/lib/billing/receipt"
import {
  canWithdraw,
  refundAmount,
  withdrawalReceipt,
} from "@/lib/billing/withdrawal"
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Withdraw from a contract") }
}

export default async function WithdrawOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const user = await requireUser(`/app/withdraw/${id}`)
  const t = await getTranslate()
  const locale = await getLocale()
  const payment = await prisma.payment.findFirst({
    where: { id, userId: user.id },
    include: { withdrawal: true },
  })

  if (!payment) notFound()

  const { withdrawal } = payment

  if (withdrawal) {
    const { subject, text } = withdrawalReceipt({ ...payment, withdrawal })

    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {subject}
        </h1>
        <Alert>
          <AlertDescription>
            {payment.refundedAt
              ? t(
                  "The refund is on its way. Your bank can take a few days to show it.",
                )
              : t(
                  "The refund could not start yet. You have nothing to do: it is made within 14 days.",
                )}
          </AlertDescription>
        </Alert>
        <p>
          {withdrawal.emailedAt
            ? t("A copy of this receipt was sent to {email}.", {
                email: withdrawal.email,
              })
            : t("Download this receipt and keep it.")}
        </p>
        <pre className="whitespace-pre-wrap break-words rounded-lg border bg-muted/40 p-4 font-sans text-sm">
          {text.split("\n").slice(2).join("\n").trim()}
        </pre>
        <Button asChild variant="outline">
          <a href={`/app/api/withdrawals/${id}`} download>
            {t("Download the receipt")}
          </a>
        </Button>
      </div>
    )
  }

  if (!canWithdraw(payment)) notFound()

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {t("Withdraw from a contract")}
      </h1>
      {error === "invalid" && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("Check your name and your email.")}
          </AlertDescription>
        </Alert>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded-lg border p-4 text-sm">
        <dt className="text-muted-foreground">{t("Order")}</dt>
        <dd>{paymentLabel(payment, t)}</dd>
        <dt className="text-muted-foreground">{t("Amount")}</dt>
        <dd>{money(payment.amount, payment.currency, locale)}</dd>
        <dt className="text-muted-foreground">{t("Ordered on")}</dt>
        <dd>
          {new Intl.DateTimeFormat(locale, {
            dateStyle: "long",
            timeZone: "Europe/Paris",
          }).format(payment.createdAt)}
        </dd>
        <dt className="text-muted-foreground">{t("Reference")}</dt>
        <dd className="break-all">{payment.reference}</dd>
      </dl>
      <p className="text-muted-foreground">
        {t("{amount} will be refunded with the payment method of the order.", {
          amount: money(
            await refundAmount(prisma, payment),
            payment.currency,
            locale,
          ),
        })}{" "}
        {payment.kind === "subscription"
          ? `${t("Each creation or modification used is due at its normal price, €1.")} ${t("The Pro subscription ends at once.")}`
          : t("You then stop using the code of this order.")}
      </p>
      <form action={withdrawAction.bind(null, id)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">{t("Full name")}</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            maxLength={200}
            defaultValue={user.name ?? ""}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("Email for the receipt")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            defaultValue={user.email ?? ""}
          />
        </div>
        <Button type="submit">{t("Confirm withdrawal")}</Button>
      </form>
    </div>
  )
}
