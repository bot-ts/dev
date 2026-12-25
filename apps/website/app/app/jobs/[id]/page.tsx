import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JobProgress } from "@/components/app/JobProgress"
import { jobView } from "@/lib/jobs/view"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Generation" }

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ checkout?: string }>
}) {
  const { id } = await params
  const { checkout } = await searchParams
  const user = await requireUser(`/app/jobs/${encodeURIComponent(id)}`)
  const job = await prisma.job.findFirst({ where: { id, userId: user.id } })

  if (!job) notFound()

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {job.type === "create" ? "Creating your bot" : "Modifying your bot"}
        </h1>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
          {job.prompt}
        </p>
      </div>
      <JobProgress initial={jobView(job)} checkout={checkout} />
    </div>
  )
}
