import { after, NextResponse } from "next/server"
import { createJobCheckout } from "@/lib/billing/stripe"
import { type CreateJobInput, createJob } from "@/lib/jobs/create"
import { triggerJob } from "@/lib/jobs/trigger"
import { prisma } from "@/lib/prisma"
import { appUrl } from "@/lib/urls"

/** Create a job and answer 202 when it is covered, 402 when it has to be paid */
export async function startJob(input: CreateJobInput) {
  const { job, checkoutUrl } = await createJob(prisma, input, {
    createCheckout: createJobCheckout,
  })

  if (checkoutUrl) {
    // the page asks for the consent of the buyer, then opens Stripe
    return NextResponse.json(
      { jobId: job.id, checkoutUrl: appUrl(`/app/jobs/${job.id}`) },
      { status: 402 },
    )
  }

  after(() => triggerJob(job.id))

  return NextResponse.json({ jobId: job.id }, { status: 202 })
}
