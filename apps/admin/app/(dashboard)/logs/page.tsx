"use client"

import { Pause, Play } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { EmptyState, ErrorState, PageHeader } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input, Select } from "@/components/ui/form"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import type { LogLevel, LogLine } from "@/lib/types"
import { cn } from "@/lib/utils"

const MAX_LINES = 1000

const levels: Record<LogLevel, string> = {
  info: "text-sky-600 dark:text-sky-400",
  success: "text-green-700 dark:text-green-400",
  warn: "text-amber-700 dark:text-amber-400",
  error: "text-red-600 dark:text-red-400",
}

// biome-ignore lint/suspicious/noControlCharactersInRegex: strips terminal colors
const ansi = /\u001b\[[0-9;]*m/g

const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "medium" })

const keyOf = (line: LogLine) => `${line.t}:${line.level}:${line.message}`

function merge(current: LogLine[], incoming: LogLine[]) {
  const known = new Set(current.map(keyOf))
  const added = incoming.filter((line) => !known.has(keyOf(line)))
  if (!added.length) return current
  return [...current, ...added].sort((a, b) => a.t - b.t).slice(-MAX_LINES)
}

function useLogs() {
  const [lines, setLines] = useState<LogLine[]>([])
  const [connected, setConnected] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const last = useRef(0)

  const backfill = useCallback(async () => {
    try {
      const history = await api.logs(last.current || undefined)
      setLines((current) => merge(current, history))
      setError(null)
      setLoaded(true)
    } catch (cause) {
      setError(cause)
    }
  }, [])

  useEffect(() => {
    last.current = lines.at(-1)?.t ?? 0
  }, [lines])

  useEffect(() => {
    backfill()
    const source = new EventSource(api.logStreamUrl(), {
      withCredentials: true,
    })
    source.onopen = () => {
      setConnected(true)
      backfill()
    }
    source.onerror = () => setConnected(false)
    source.onmessage = (event) => {
      const line = JSON.parse(event.data) as LogLine
      setLines((current) => merge(current, [line]))
    }
    return () => source.close()
  }, [backfill])

  return { lines, connected, loaded, error, retry: backfill }
}

export default function LogsPage() {
  const { lines, connected, loaded, error, retry } = useLogs()
  const [frozen, setFrozen] = useState<LogLine[] | null>(null)
  const [level, setLevel] = useState<LogLevel | "all">("all")
  const [search, setSearch] = useState("")
  const container = useRef<HTMLDivElement>(null)
  const follow = useRef(true)

  const visible = useMemo(() => {
    const needle = search.toLowerCase()
    return (frozen ?? lines)
      .map((line) => ({ ...line, message: line.message.replace(ansi, "") }))
      .filter(
        (line) =>
          (level === "all" || line.level === level) &&
          line.message.toLowerCase().includes(needle),
      )
  }, [frozen, lines, level, search])

  useEffect(() => {
    const element = container.current
    if (element && follow.current && visible.length)
      element.scrollTop = element.scrollHeight
  }, [visible])

  return (
    <>
      <PageHeader title="Logs" description="Last 1000 lines, live">
        <Badge>
          <span
            className={cn(
              "size-2 rounded-full",
              connected ? "bg-green-500" : "bg-red-500",
            )}
          />
          {connected ? "Live" : "Disconnected"}
        </Badge>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFrozen(frozen ? null : lines)}
        >
          {frozen ? <Play /> : <Pause />}
          {frozen ? "Resume" : "Pause"}
        </Button>
      </PageHeader>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select
          aria-label="Level"
          className="sm:w-40"
          value={level}
          onChange={(event) => setLevel(event.target.value as LogLevel | "all")}
        >
          <option value="all">All levels</option>
          {Object.keys(levels).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
        <Input
          aria-label="Search logs"
          placeholder="Search logs…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      {error && !loaded ? (
        <ErrorState error={error} onRetry={retry} />
      ) : !loaded ? (
        <Skeleton className="h-96 w-full" />
      ) : !visible.length ? (
        <EmptyState title="No matching log lines" />
      ) : (
        <div
          ref={container}
          role="log"
          onScroll={(event) => {
            const element = event.currentTarget
            follow.current =
              element.scrollHeight - element.scrollTop - element.clientHeight <
              40
          }}
          className="h-[calc(100dvh-16rem)] min-h-80 overflow-y-auto rounded-lg border bg-card p-3 font-mono text-xs"
        >
          {visible.map((line) => (
            <div
              key={keyOf(line)}
              className="flex flex-wrap gap-x-3 py-0.5 sm:flex-nowrap"
            >
              <span className="text-muted-foreground">
                {time.format(line.t)}
              </span>
              <span
                className={cn("w-14 shrink-0 uppercase", levels[line.level])}
              >
                {line.level}
              </span>
              <span className="w-full min-w-0 whitespace-pre-wrap break-words sm:w-auto">
                {line.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
