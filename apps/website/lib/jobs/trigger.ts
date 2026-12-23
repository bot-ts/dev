import { appUrl } from "@/lib/urls"

export const JOBS_SECRET_HEADER = "x-jobs-secret"

/**
 * Ask a new function invocation to run the job, it answers before running it.
 * A lost trigger is recovered when the job is polled.
 */
export async function triggerJob(jobId: string) {
  const secret = process.env.JOBS_SECRET

  if (!secret) {
    console.error("JOBS_SECRET is not set, jobs cannot run")
    return
  }

  try {
    const response = await fetch(appUrl(`/app/api/jobs/${jobId}/run`), {
      method: "POST",
      headers: { [JOBS_SECRET_HEADER]: secret },
      signal: AbortSignal.timeout(30_000),
    })

    if (!response.ok) {
      console.error(`Job ${jobId} was not triggered: ${response.status}`)
    }
  } catch {
    console.error(`Job ${jobId} was not triggered`)
  }
}
