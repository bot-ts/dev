"use client"

import { useQuery } from "@tanstack/react-query"
import { Check, Circle, Loader2, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { postJson } from "@/components/app/useStartJob"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { celebrate } from "@/lib/confetti"
import type { JobView } from "@/lib/jobs/view"
import { cn } from "@/lib/utils"

const steps = [
  { id: "planning", label: "Planning" },
  { id: "scaffolding", label: "Scaffolding" },
  { id: "filling", label: "Writing the files" },
  { id: "validating", label: "Validating" },
  { id: "done", label: "Done" },
]

export const JobProgress = ({
  initial,
  checkout,
}: {
  initial: JobView
  checkout?: string
}) => {
  const [retrying, setRetrying] = useState(false)
  const { data: job, refetch } = useQuery({
    queryKey: ["job", initial.id],
    async queryFn() {
      const response = await fetch(`/app/api/jobs/${initial.id}`)
      if (!response.ok) throw new Error("Unable to read the job")
      return (await response.json()) as JobView
    },
    initialData: initial,
    refetchInterval({ state }) {
      const status = state.data?.status
      return status === "done" || status === "failed" ? false : 1500
    },
  })

  const finished = job.status === "done" && initial.status !== "done"
  useEffect(() => {
    if (finished) celebrate()
  }, [finished])

  const current =
    job.status === "done"
      ? steps.length
      : Math.max(
          0,
          steps.findIndex((step) => step.id === job.progress?.step),
        )
  const { done = 0, total = 0 } = job.progress ?? {}
  const percent =
    job.status === "done"
      ? 100
      : job.status === "running"
        ? Math.round(
            [5, 15, 20 + (total ? (done / total) * 65 : 0), 90, 100][current],
          )
        : 0

  const retry = async () => {
    setRetrying(true)
    const { status, data } = await postJson(`/app/api/jobs/${job.id}/retry`)
    if (status !== 202) toast.error(data.error ?? "Unable to retry")
    await refetch()
    setRetrying(false)
  }

  if (job.status === "awaiting_payment") {
    return (
      <div className="space-y-4">
        <Alert>
          <AlertTitle>
            {checkout === "success"
              ? "Waiting for the payment confirmation"
              : "Payment required"}
          </AlertTitle>
          <AlertDescription>
            {checkout === "success"
              ? "The generation starts as soon as Stripe confirms your payment."
              : "The generation starts once the 1 € payment is made."}
          </AlertDescription>
        </Alert>
        {checkout !== "success" && job.checkoutUrl && (
          <Button asChild>
            <a href={job.checkoutUrl}>Pay 1 €</a>
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6 rounded-2xl border bg-card p-5 sm:p-6">
      <Progress value={percent} aria-label="Progress" />
      <ol className="space-y-3">
        {steps.map((step, index) => {
          const complete = index < current
          const active = index === current && job.status === "running"
          const failed = index === current && job.status === "failed"

          return (
            <li
              key={step.id}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex items-center gap-3",
                !complete && !active && !failed && "text-muted-foreground",
              )}
            >
              {complete ? (
                <Check className="size-4 text-primary" />
              ) : active ? (
                <Loader2 className="size-4 animate-spin" />
              ) : failed ? (
                <X className="size-4 text-destructive" />
              ) : (
                <Circle className="size-4" />
              )}
              {step.label}
              {step.id === "filling" && total > 0 && ` (${done}/${total})`}
            </li>
          )
        })}
      </ol>
      {job.status === "queued" && (
        <p className="text-sm text-muted-foreground">
          Waiting for the generation to start…
        </p>
      )}
      {job.status === "failed" && (
        <>
          <Alert variant="destructive">
            <AlertTitle>The generation failed</AlertTitle>
            <AlertDescription>{job.error}</AlertDescription>
          </Alert>
          <div className="flex gap-2">
            {job.retryable && (
              <Button onClick={retry} disabled={retrying}>
                Retry, already paid
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={job.botId ? `/app/bots/${job.botId}` : "/app"}>
                Back
              </Link>
            </Button>
          </div>
        </>
      )}
      {job.status === "done" && (
        <div className="space-y-3">
          <p>{job.result?.summary}</p>
          {job.result?.warnings.length ? (
            <Alert>
              <AlertTitle>Warnings</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4">
                  {job.result.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`/app/bots/${job.botId}/launch`}>
                {job.type === "create" ? "Launch your bot" : "Update your bot"}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/app/bots/${job.botId}`}>See the files</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
