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
    <div className="min-h-svh">
      <AppHeader user={{ name, image }} />
      <main className="container py-8">{children}</main>
    </div>
  )
}
