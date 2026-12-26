import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { LegalConsent } from "@/components/site/LegalConsent"
import { Logo, LogoMark } from "@/components/site/Logo"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { signInAction } from "@/lib/auth.actions"
import { safeCallbackUrl } from "@/lib/callback-url"
import { translator } from "@/lib/i18n"
import { getLocale, getTranslate } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()

  return { title: t("Sign in"), robots: { index: false } }
}

const providers = [
  { id: "discord", label: "Discord", icon: DiscordIcon },
  { id: "github", label: "GitHub", icon: GitHubIcon },
] as const

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>
}) {
  const { callbackUrl, error } = await searchParams
  const locale = await getLocale()
  const t = translator(locale)
  const target = safeCallbackUrl(callbackUrl)

  // A stale cookie must not loop: only redirect with a valid session
  const session = error ? null : await auth().catch(() => null)
  if (session?.user) redirect(target)

  return (
    <main
      lang={locale}
      className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1"
    >
      <div className="flex flex-col justify-between gap-10 bg-brand p-6 text-white sm:p-10">
        <Logo />
        <p className="max-w-md text-balance font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          {t("Describe a bot, get its source code.")}
        </p>
        <LogoMark className="logo-awake hidden size-24 lg:block" />
      </div>
      <div className="flex items-start justify-center p-6 py-12 sm:p-10 lg:items-center">
        <div className="w-full max-w-sm space-y-4">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">{t("Sign in")}</h1>
            <p className="mt-2 text-muted-foreground">
              {t("Your account is created on your first visit.")}
            </p>
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error === "OAuthAccountNotLinked"
                  ? t(
                      "An account already exists with this email. Sign in with the provider you used first.",
                    )
                  : t("Sign in failed, please try again.")}
              </AlertDescription>
            </Alert>
          )}
          {providers.map(({ id, label, icon: Icon }) => (
            <form key={id} action={signInAction.bind(null, id, target)}>
              <Button
                type="submit"
                size="lg"
                variant="outline"
                className="w-full gap-3"
              >
                <Icon className="size-5" />{" "}
                {t("Continue with {label}", { label })}
              </Button>
            </form>
          ))}
          <LegalConsent locale={locale} />
        </div>
      </div>
    </main>
  )
}
