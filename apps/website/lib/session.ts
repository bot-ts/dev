import "server-only"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { signInUrl } from "@/lib/callback-url"

export async function requireUser(callbackUrl = "/app") {
  const session = await auth()

  if (!session?.user?.id) redirect(signInUrl(callbackUrl))

  return session.user as typeof session.user & { id: string }
}
