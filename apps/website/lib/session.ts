import "server-only"
import { notFound, redirect } from "next/navigation"
import { isAdmin } from "@/lib/admin/access"
import { auth } from "@/lib/auth"
import { signInUrl } from "@/lib/callback-url"
import { prisma } from "@/lib/prisma"

export async function requireUser(callbackUrl = "/app") {
  const session = await auth()

  if (!session?.user?.id) redirect(signInUrl(callbackUrl))

  return session.user as typeof session.user & { id: string }
}

/** The page does not exist for anyone else */
export async function requireAdmin(callbackUrl = "/app/admin") {
  const user = await requireUser(callbackUrl)

  if (!(await isAdmin(prisma, user.id))) notFound()

  return user
}
