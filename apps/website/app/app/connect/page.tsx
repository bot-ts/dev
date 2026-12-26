import type { Metadata } from "next"
import { connectAction } from "@/app/app/actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { getTranslate } from "@/lib/i18n/server"
import { isCodeChallenge } from "@/lib/oauth/pkce"
import { isAllowedRedirectUri } from "@/lib/oauth/redirect"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return { title: t("Connect a dashboard") }
}

interface Query {
  client?: string
  redirect_uri?: string
  state?: string
  code_challenge?: string
  code_challenge_method?: string
}

export default async function ConnectPage({
  searchParams,
}: {
  searchParams: Promise<Query>
}) {
  const query = await searchParams
  const t = await getTranslate()
  const user = await requireUser(
    `/app/connect?${new URLSearchParams(query as Record<string, string>)}`,
  )
  const {
    client,
    redirect_uri: redirectUri,
    state,
    code_challenge: challenge,
  } = query

  if (
    client !== "local-dashboard" ||
    !isAllowedRedirectUri(redirectUri) ||
    !state ||
    state.length > 512 ||
    !challenge ||
    !isCodeChallenge(challenge) ||
    query.code_challenge_method !== "S256"
  ) {
    return (
      <Alert variant="destructive" className="mx-auto max-w-md">
        <AlertTitle>{t("Invalid connection request")}</AlertTitle>
        <AlertDescription>
          {t("Start the connection again from the dashboard of your bot.")}
        </AlertDescription>
      </Alert>
    )
  }

  const bots = await prisma.bot.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  })

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>{t("Connect your local dashboard")}</CardTitle>
        <CardDescription>
          {t(
            "The dashboard running at {host} will be able to send the sources of one bot here and request modifications, which may use your included quota.",
            { host: new URL(redirectUri).host },
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={connectAction} className="space-y-4">
          <input type="hidden" name="redirect_uri" value={redirectUri} />
          <input type="hidden" name="state" value={state} />
          <input type="hidden" name="code_challenge" value={challenge} />
          <fieldset className="max-h-64 space-y-2 overflow-auto">
            <legend className="mb-2 text-sm font-medium">{t("Bot")}</legend>
            {bots.map((bot, index) => (
              <label key={bot.id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="bot"
                  value={bot.id}
                  defaultChecked={index === 0}
                />
                <span className="truncate">{bot.name}</span>
              </label>
            ))}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="bot"
                value=""
                defaultChecked={bots.length === 0}
              />
              {t("A new bot, imported from the dashboard")}
            </label>
          </fieldset>
          <Input
            name="name"
            maxLength={40}
            placeholder={t("Name of the imported bot")}
            aria-label={t("Name of the imported bot")}
          />
          <div className="flex justify-end gap-2">
            <Button type="submit" name="decision" value="deny" variant="ghost">
              {t("Cancel")}
            </Button>
            <Button type="submit" name="decision" value="allow">
              {t("Allow")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
