"use client"

import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export async function postJson<T>(url: string, body?: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  })
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string
    code?: string
  }

  return { status: response.status, data }
}

/** Start a job, then show its progress or go to Stripe Checkout */
export function useStartJob(url: string) {
  const router = useRouter()

  return useMutation({
    async mutationFn(body: Record<string, unknown>) {
      const { status, data } = await postJson<{
        jobId?: string
        checkoutUrl?: string
      }>(url, body)

      if (status === 402 && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl)
      } else if (status === 202) {
        router.push(`/app/jobs/${data.jobId}`)
      } else {
        throw new Error(data.error ?? "The request failed")
      }
    },
    onError: (error) => toast.error(error.message),
  })
}
