import type { Metadata } from "next"
import type { PropsWithChildren } from "react"
import { AppHeader } from "@/components/app/AppHeader"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = {
  title: { default: "App", template: "%s - bot.ts" },
  robots: { index: false },
}

export const dynamic = "force-dynamic"

export default async function AppLayout({ children }: PropsWithChildren) {
  const { name, image } = await requireUser()

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader user={{ name, image }} />
      <main className="container flex-1 py-8 sm:py-12">{children}</main>
    </div>
  )
}
