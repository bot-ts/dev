import type { Metadata } from "next"
import { linkAccountAction, revokeTokenAction } from "@/app/app/actions"
import { DeleteAccount } from "@/components/app/DeleteAccount"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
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
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Account") }
}

const providers = [
  { id: "discord", label: "Discord", icon: DiscordIcon },
  { id: "github", label: "GitHub", icon: GitHubIcon },
] as const

const date = (value: Date, locale: string) =>
  locale === "en"
    ? value.toISOString().slice(0, 10)
    : new Intl.DateTimeFormat(locale, { timeZone: "UTC" }).format(value)

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const user = await requireUser("/app/account")
  const t = await getTranslate()
  const locale = await getLocale()
  const [accounts, tokens] = await Promise.all([
    prisma.account.findMany({
      where: { userId: user.id },
      select: { provider: true },
    }),
    prisma.oAuthToken.findMany({
      where: {
        userId: user.id,
        revokedAt: null,
        refreshExpiresAt: { gt: new Date() },
      },
      include: { bot: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ])

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        {t("Account")}
      </h1>

      {error === "delete" && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("Your account was not deleted, try again later.")}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("Linked providers")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {providers.map(({ id, label, icon: Icon }) => (
            <div key={id} className="flex items-center gap-3">
              <Icon className="size-4" />
              <span className="flex-1">{label}</span>
              {accounts.some((account) => account.provider === id) ? (
                <Badge variant="secondary">{t("Linked")}</Badge>
              ) : (
                <form action={linkAccountAction.bind(null, id, "/app/account")}>
                  <Button type="submit" variant="outline" size="sm">
                    {t("Link {label}", { label })}
                  </Button>
                </form>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Connected dashboards")}</CardTitle>
          <CardDescription>
            {t("Local bot dashboards allowed to send modifications for a bot.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("No dashboard is connected.")}
            </p>
          ) : (
            <ul className="divide-y">
              {tokens.map((token) => (
                <li key={token.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{token.bot.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {token.lastUsedAt
                        ? t("Connected on {date}, last used on {used}", {
                            date: date(token.createdAt, locale),
                            used: date(token.lastUsedAt, locale),
                          })
                        : t("Connected on {date}", {
                            date: date(token.createdAt, locale),
                          })}
                    </p>
                  </div>
                  <form action={revokeTokenAction.bind(null, token.id)}>
                    <Button type="submit" variant="outline" size="sm">
                      {t("Revoke")}
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("Delete my account")}</CardTitle>
          <CardDescription>
            {t(
              "Your profile, your bots and your requests are deleted. The payments are kept without your name, as required by law.",
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DeleteAccount />
        </CardContent>
      </Card>
    </div>
  )
}
