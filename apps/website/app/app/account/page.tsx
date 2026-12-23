import type { Metadata } from "next"
import { linkAccountAction, revokeTokenAction } from "@/app/app/actions"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Account" }

const providers = [
  { id: "discord", label: "Discord", icon: DiscordIcon },
  { id: "github", label: "GitHub", icon: GitHubIcon },
] as const

const date = (value: Date) => value.toISOString().slice(0, 10)

export default async function AccountPage() {
  const user = await requireUser("/app/account")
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
      <h1 className="text-2xl font-bold">Account</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Linked providers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {providers.map(({ id, label, icon: Icon }) => (
            <div key={id} className="flex items-center gap-3">
              <Icon className="size-4" />
              <span className="flex-1">{label}</span>
              {accounts.some((account) => account.provider === id) ? (
                <Badge variant="secondary">Linked</Badge>
              ) : (
                <form action={linkAccountAction.bind(null, id, "/app/account")}>
                  <Button type="submit" variant="outline" size="sm">
                    Link {label}
                  </Button>
                </form>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Connected dashboards</CardTitle>
          <CardDescription>
            Local bot dashboards allowed to send modifications for a bot.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No dashboard is connected.
            </p>
          ) : (
            <ul className="divide-y">
              {tokens.map((token) => (
                <li key={token.id} className="flex items-center gap-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{token.bot.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Connected on {date(token.createdAt)}
                      {token.lastUsedAt &&
                        `, last used on ${date(token.lastUsedAt)}`}
                    </p>
                  </div>
                  <form action={revokeTokenAction.bind(null, token.id)}>
                    <Button type="submit" variant="outline" size="sm">
                      Revoke
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
