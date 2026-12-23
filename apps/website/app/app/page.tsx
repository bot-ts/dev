import type { Metadata } from "next"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Bots" }

export default async function BotsPage() {
  await requireUser()

  return (
    <>
      <h1 className="text-2xl font-bold">Bots</h1>
      <p className="mt-2 text-muted-foreground">
        Creating bots from a prompt is coming soon.
      </p>
    </>
  )
}
