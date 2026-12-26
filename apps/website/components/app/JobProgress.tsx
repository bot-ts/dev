"use client"

import { useQuery } from "@tanstack/react-query"
import { Check, Circle, Loader2, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { payJobAction } from "@/app/app/actions"
import { ConsentCheckbox } from "@/components/app/ConsentCheckbox"
import { postJson } from "@/components/app/useStartJob"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { celebrate } from "@/lib/confetti"
import type { Message, Translate } from "@/lib/i18n/translate"
import type { JobView } from "@/lib/jobs/view"
import { cn } from "@/lib/utils"

const steps: { id: string; label: Message }[] = [
  { id: "planning", label: "Planning" },
  { id: "scaffolding", label: "Scaffolding" },
  { id: "filling", label: "Writing the files" },
  { id: "validating", label: "Validating" },
  { id: "done", label: "Done" },
]

/** Stored messages with a variable part, matched to translate the sentence around it */
const templates: [RegExp, Message, string[]][] = [
  [
    /^(\S+) "(.*)" was skipped: it already exists natively$/,
    '{type} "{name}" was skipped: it already exists natively',
    ["type", "name"],
  ],
  [
    /^(\S+) "(.*?)" was skipped: (.*)$/,
    '{type} "{name}" was skipped: {reason}',
    ["type", "name", "reason"],
  ],
  [
    /^(\S+) could not be written: ([\s\S]*)$/,
    "{path} could not be written: {reason}",
    ["path", "reason"],
  ],
  [
    /^(\S+) does not compile, line (\d+): ([\s\S]*)$/,
    "{path} does not compile, line {line}: {reason}",
    ["path", "line", "reason"],
  ],
  [/^(\S+) cannot be edited$/, "{path} cannot be edited", ["path"]],
  [
    /^The model did not finish \((.*)\)$/,
    "The model did not finish ({reason})",
    ["reason"],
  ],
]

const translateStored = (t: Translate, text: string) => {
  for (const [pattern, message, names] of templates) {
    const match = pattern.exec(text)
    if (!match) continue
    return t(
      message,
      Object.fromEntries(names.map((name, index) => [name, match[index + 1]])),
    )
  }
  return t.dynamic(text)
}

export const JobProgress = ({
  initial,
  checkout,
  contactHref,
}: {
  initial: JobView
  contactHref: string
  checkout?: string
}) => {
  const t = useTranslate()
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
    if (status !== 202) toast.error(t.dynamic(data.error ?? "Unable to retry"))
    await refetch()
    setRetrying(false)
  }

  if (job.status === "awaiting_payment") {
    return (
      <div className="space-y-4">
        <Alert>
          <AlertTitle>
            {checkout === "success"
              ? t("Waiting for the payment confirmation")
              : t("Payment required")}
          </AlertTitle>
          <AlertDescription>
            {checkout === "success"
              ? t(
                  "The generation starts as soon as Stripe confirms your payment.",
                )
              : t("The generation starts once the 1 € payment is made.")}
          </AlertDescription>
        </Alert>
        {checkout !== "success" && job.payable && (
          <form action={payJobAction.bind(null, job.id)} className="space-y-4">
            <ConsentCheckbox
              kind={job.type === "create" ? "bot" : "modification"}
            />
            <Button type="submit">{t("Pay 1 €")}</Button>
          </form>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6 rounded-2xl border bg-card p-5 sm:p-6">
      <Progress value={percent} aria-label={t("Progress")} />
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
              {t(step.label)}
              {step.id === "filling" && total > 0 && ` (${done}/${total})`}
            </li>
          )
        })}
      </ol>
      {job.status === "queued" && (
        <p className="text-sm text-muted-foreground">
          {t("Waiting for the generation to start…")}
        </p>
      )}
      {job.status === "failed" && (
        <>
          <Alert variant="destructive">
            <AlertTitle>{t("The generation failed")}</AlertTitle>
            <AlertDescription>
              {job.error && translateStored(t, job.error)}
            </AlertDescription>
          </Alert>
          {job.refundable && (
            <p className="text-sm">
              <Link href={contactHref} className="underline underline-offset-4">
                {t(
                  "This generation cannot be started again. Contact us to be refunded.",
                )}
              </Link>
            </p>
          )}
          <div className="flex gap-2">
            {job.retryable && (
              <Button onClick={retry} disabled={retrying}>
                {t("Retry, already paid")}
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={job.botId ? `/app/bots/${job.botId}` : "/app"}>
                {t("Back")}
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
              <AlertTitle>{t("Warnings")}</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4">
                  {job.result.warnings.map((warning) => (
                    <li key={warning}>{translateStored(t, warning)}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`/app/bots/${job.botId}/launch`}>
                {job.type === "create"
                  ? t("Launch your bot")
                  : t("Update your bot")}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/app/bots/${job.botId}`}>{t("See the files")}</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
