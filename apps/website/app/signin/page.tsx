import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { Logo } from "@/components/site/Logo"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { signInAction } from "@/lib/auth.actions"
import { safeCallbackUrl } from "@/lib/callback-url"

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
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
  const target = safeCallbackUrl(callbackUrl)

  // A stale cookie must not loop: only redirect with a valid session
  const session = error ? null : await auth().catch(() => null)
  if (session?.user) redirect(target)

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      <Logo />
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Create and manage your bots from a prompt.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error === "OAuthAccountNotLinked"
                  ? "An account already exists with this email. Sign in with the provider you used first."
                  : "Sign in failed, please try again."}
              </AlertDescription>
            </Alert>
          )}
          {providers.map(({ id, label, icon: Icon }) => (
            <form key={id} action={signInAction.bind(null, id, target)}>
              <Button type="submit" variant="outline" className="w-full gap-2">
                <Icon className="size-4" /> Continue with {label}
              </Button>
            </form>
          ))}
        </CardContent>
      </Card>
    </main>
  )
}
