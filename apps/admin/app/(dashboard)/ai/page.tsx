"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Check,
  Circle,
  CircleX,
  ExternalLink,
  Loader2,
  Sparkles,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { useSaasStatus } from "@/components/app-shell"
import { buildDiffs, DiffView } from "@/components/diff-view"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/form"
import { ApiError, api } from "@/lib/api"
import type { SaasJob, SaasModifyResponse, SaasStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "botts-job"

const steps = [
  { status: "awaiting_payment", label: "Payment" },
  { status: "queued", label: "Queued" },
  { status: "running", label: "Generating" },
  { status: "done", label: "Ready to apply" },
] as const

function Timeline({ job, paid }: { job: SaasJob; paid: boolean }) {
  const visible = steps.filter(
    (step) => step.status !== "awaiting_payment" || paid,
  )
  const current = visible.findIndex((step) => step.status === job.status)

  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:gap-6">
      {visible.map((step, index) => {
        const done = job.status === "done" || index < current
        const active = !done && index === current
        return (
          <li
            key={step.status}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-2 text-sm",
              !done && !active && "text-muted-foreground",
            )}
          >
            {done ? (
              <Check className="size-4 text-green-600" />
            ) : active ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Circle className="size-4" />
            )}
            {step.label}
          </li>
        )
      })}
    </ol>
  )
}

function Job({
  job: { jobId, checkoutUrl },
  onReset,
}: {
  job: SaasModifyResponse
  onReset: () => void
}) {
  const client = useQueryClient()
  const job = useQuery({
    queryKey: ["job", jobId],
    queryFn: () => api.saasJob(jobId),
    refetchInterval: (query) =>
      ["done", "failed"].includes(query.state.data?.status ?? "")
        ? false
        : 2000,
    refetchIntervalInBackground: true,
  })
  const apply = useMutation({
    mutationFn: () => api.saasApply(jobId),
    onSuccess: ({ written, deleted }) =>
      toast.success(
        `Applied: ${written.length} files written, ${deleted.length} deleted`,
      ),
  })
  const status = job.data?.status
  const result = job.data?.result
  const diffs = useMemo(() => result && buildDiffs(result), [result])

  useEffect(() => {
    if (status === "done")
      client.invalidateQueries({ queryKey: ["saas-status"] })
  }, [status, client])

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <CardTitle>Modification job</CardTitle>
        <Button variant="ghost" size="sm" onClick={onReset}>
          {status === "done" || status === "failed" ? "New prompt" : "Dismiss"}
        </Button>
      </div>
      <QueryView query={job}>
        {(data) =>
          data.status === "failed" ? (
            <p
              role="alert"
              className="flex items-center gap-2 text-sm text-destructive"
            >
              <CircleX className="size-4 shrink-0" />
              {data.error ?? "The generation failed"}
            </p>
          ) : (
            <Timeline job={data} paid={checkoutUrl !== undefined} />
          )
        }
      </QueryView>
      {status === "awaiting_payment" &&
        checkoutUrl &&
        /^https?:\/\//.test(checkoutUrl) && (
          <div className="flex flex-col items-start gap-2 text-sm">
            <p className="text-muted-foreground">
              This modification is not covered by your quota. Complete the
              payment, the job starts automatically.
            </p>
            <Button asChild variant="outline">
              <a href={checkoutUrl} target="_blank" rel="noreferrer">
                <ExternalLink />
                Open checkout
              </a>
            </Button>
          </div>
        )}
      {diffs &&
        (diffs.length ? (
          <>
            <DiffView files={diffs} />
            <Button
              className="self-start"
              disabled={apply.isPending || apply.isSuccess}
              onClick={() => apply.mutate()}
            >
              <Check />
              {apply.isSuccess ? "Applied" : "Apply changes"}
            </Button>
          </>
        ) : (
          <EmptyState title="No file changed" />
        ))}
    </Card>
  )
}

function LinkCard() {
  const connect = useMutation({ mutationFn: api.saasConnect })

  return (
    <Card className="flex max-w-xl flex-col items-start gap-3 p-6">
      <CardTitle>Link your bot</CardTitle>
      <p className="text-sm text-muted-foreground">
        Connect this bot to your bot.ts cloud account to generate modifications
        from a prompt.
      </p>
      <Button onClick={() => connect.mutate()} disabled={connect.isPending}>
        <Sparkles />
        Connect to bot.ts cloud
      </Button>
      {connect.error && (
        <p role="alert" className="text-sm text-destructive">
          {connect.error.message}
        </p>
      )}
    </Card>
  )
}

function storedJob(): SaasModifyResponse | null {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null")
  } catch {
    return null
  }
}

function Workspace({ status }: { status: SaasStatus }) {
  const [prompt, setPrompt] = useState("")
  const [job, setJob] = useState(storedJob)

  function select(next: SaasModifyResponse | null) {
    if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    else sessionStorage.removeItem(STORAGE_KEY)
    setJob(next)
  }

  const modify = useMutation({
    mutationFn: api.saasModify,
    onSuccess: (response) => {
      select(response)
      // may be blocked by the browser, the job card keeps a visible link
      if (response.checkoutUrl && /^https?:\/\//.test(response.checkoutUrl))
        window.open(response.checkoutUrl, "_blank", "noopener,noreferrer")
    },
  })

  const { quota } = status

  return (
    <>
      <Card className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
        <p>
          <span className="text-muted-foreground">Account </span>
          <span className="font-medium">{status.account?.name}</span>
        </p>
        {quota && (
          <>
            <p>
              <span className="text-muted-foreground">Plan </span>
              <span className="font-medium">
                {quota.plan === "pro" ? "Pro" : "Pay as you go"}
              </span>
            </p>
            {quota.plan === "pro" && (
              <p>
                <span className="text-muted-foreground">
                  Included modifications used{" "}
                </span>
                <span className="font-medium tabular-nums">
                  {quota.modifications.used} / {quota.modifications.included}
                </span>
              </p>
            )}
          </>
        )}
      </Card>
      {job ? (
        <Job job={job} onReset={() => select(null)} />
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            modify.mutate(prompt.trim())
          }}
        >
          <Textarea
            aria-label="Describe the modification"
            placeholder="Add a /poll command with buttons to vote…"
            rows={6}
            maxLength={4000}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Your source files and package.json are sent to bot.ts cloud. Nothing
            is written before you apply the changes.
          </p>
          <Button
            type="submit"
            className="self-start"
            disabled={!prompt.trim() || modify.isPending}
          >
            <Sparkles />
            {modify.isPending ? "Sending…" : "Generate changes"}
          </Button>
        </form>
      )}
    </>
  )
}

export default function AiPage() {
  const saas = useSaasStatus()
  const disabled = saas.error instanceof ApiError && saas.error.status === 404

  return (
    <>
      <PageHeader
        title="AI Modify"
        description="Describe a change, review the diff, apply it"
      />
      {disabled ? (
        <EmptyState title="bot.ts cloud is disabled">
          Set <code>dashboard.saas.enabled</code> in your config to use it.
        </EmptyState>
      ) : (
        <QueryView query={saas}>
          {(status) =>
            status.linked ? <Workspace status={status} /> : <LinkCard />
          }
        </QueryView>
      )}
    </>
  )
}
