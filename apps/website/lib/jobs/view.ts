import type { Job } from "@/lib/generated/prisma/client"
import type { JobResult } from "@/lib/jobs/run"

/** A little more than the maxDuration of the run route */
export const JOB_TIMEOUT = 15 * 60_000

export const MAX_RETRIES = 3

const isPaidFailure = (job: Job) =>
  job.status === "failed" && job.billing === "payment" && job.paidAt !== null

export const canRetry = (job: Job) =>
  isPaidFailure(job) &&
  job.retries < MAX_RETRIES &&
  (job.type === "create" || job.botId !== null)

export function jobView(job: Job) {
  return {
    id: job.id,
    type: job.type,
    status: job.status,
    botId: job.botId ?? undefined,
    error: job.error ?? undefined,
    progress: (job.progress ?? undefined) as
      | { step: string; done?: number; total?: number }
      | undefined,
    payable: job.status === "awaiting_payment" && job.checkoutUrl !== null,
    retryable: canRetry(job),
    refundable: isPaidFailure(job) && !canRetry(job),
    result:
      job.status === "done" ? (job.result as unknown as JobResult) : undefined,
  }
}

export type JobView = ReturnType<typeof jobView>
