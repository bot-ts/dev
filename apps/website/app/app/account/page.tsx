import type { Metadata } from "next"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Account" }

export default async function AccountPage() {
  await requireUser("/appaccount/")

  return (
    <>
      <h1 className="text-2xl font-bold">Account</h1>
      <p className="mt-2 text-muted-foreground">
        Account settings are coming soon.
      </p>
    </>
  )
}
