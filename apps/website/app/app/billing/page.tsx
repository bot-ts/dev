import type { Metadata } from "next"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Billing" }

export default async function BillingPage() {
  await requireUser("/appbilling/")

  return (
    <>
      <h1 className="text-2xl font-bold">Billing</h1>
      <p className="mt-2 text-muted-foreground">Billing is coming soon.</p>
    </>
  )
}
