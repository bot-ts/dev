import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { money, paymentLabel } from "@/lib/billing/receipt"
import { canWithdraw } from "@/lib/billing/withdrawal"
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Withdraw from a contract") }
}

export default async function WithdrawPage() {
  const user = await requireUser("/app/withdraw")
  const t = await getTranslate()
  const locale = await getLocale()
  const payments = await prisma.payment.findMany({
    where: { userId: user.id },
    include: { withdrawal: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  })
  const orders = payments.filter(
    (payment) => payment.withdrawal || canWithdraw(payment),
  )

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {t("Withdraw from a contract")}
      </h1>
      <p className="text-muted-foreground">
        {t(
          "You can withdraw from Pro for 14 days after you subscribe, without giving a reason. Each creation or modification used is deducted from the refund at its normal price, €1. Code delivered at once, with your agreement, cannot be refunded.",
        )}
      </p>
      {orders.length === 0 ? (
        <p>{t("You have no order to withdraw from.")}</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {orders.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <p className="font-medium">{paymentLabel(payment, t)}</p>
                <p className="text-sm text-muted-foreground">
                  {money(payment.amount, payment.currency, locale)},{" "}
                  {new Intl.DateTimeFormat(locale, {
                    dateStyle: "long",
                    timeZone: "Europe/Paris",
                  }).format(payment.createdAt)}
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href={`/app/withdraw/${payment.id}`}>
                  {payment.withdrawal
                    ? t("See the receipt")
                    : t("Withdraw from contract here")}
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
