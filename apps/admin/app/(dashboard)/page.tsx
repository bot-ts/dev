"use client"

import { useQuery } from "@tanstack/react-query"
import {
  Clock,
  Cpu,
  type LucideIcon,
  MemoryStick,
  Server,
  Users,
  Wifi,
} from "lucide-react"
import { useState } from "react"
import { TimeChart } from "@/components/charts"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import {
  formatBytes,
  formatCompact,
  formatDuration,
  formatNumber,
} from "@/lib/format"
import type { MetricPoint, MetricsRange, Overview } from "@/lib/types"
import { cn } from "@/lib/utils"

const ranges: MetricsRange[] = ["1h", "24h", "7d"]

const statusColors = {
  online: "bg-green-500",
  idle: "bg-amber-400",
  dnd: "bg-red-500",
  invisible: "bg-gray-400",
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
}) {
  return (
    <Card>
      <p className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        {label}
        <Icon className="size-4" />
      </p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </Card>
  )
}

function Summary({ data }: { data: Overview }) {
  const { bot, memory, versions } = data
  const runtime = (["node", "bun", "deno"] as const).find(
    (name) => versions[name],
  )

  return (
    <>
      <Card className="flex flex-wrap items-center gap-4">
        {bot.avatarURL ? (
          <img
            src={bot.avatarURL}
            alt=""
            className="size-14 rounded-full bg-muted"
          />
        ) : (
          <div className="size-14 rounded-full bg-muted" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold">{bot.tag}</p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className={cn("size-2 rounded-full", statusColors[bot.status])}
            />
            {bot.status}
            {bot.activity && ` · ${bot.activity.type} ${bot.activity.name}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>bot.ts {versions.botts}</Badge>
          <Badge>discord.js {versions.discordjs}</Badge>
          {runtime && (
            <Badge>
              {runtime} {versions[runtime]}
            </Badge>
          )}
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
        <Stat label="Uptime" value={formatDuration(data.uptime)} icon={Clock} />
        <Stat label="Ping" value={`${Math.round(data.ping)} ms`} icon={Wifi} />
        <Stat
          label="Guilds"
          value={formatNumber(data.guildCount)}
          icon={Server}
        />
        <Stat
          label="Users"
          value={formatCompact(data.userCount)}
          icon={Users}
        />
        <Stat
          label="Memory"
          value={formatBytes(memory.rss)}
          hint={`Heap ${formatBytes(memory.heapUsed)} / ${formatBytes(memory.heapTotal)}`}
          icon={MemoryStick}
        />
        <Stat
          label="CPU"
          value={`${data.cpu.percent.toFixed(1)}%`}
          icon={Cpu}
        />
      </div>
    </>
  )
}

function Charts({
  points,
  range,
}: {
  points: MetricPoint[]
  range: MetricsRange
}) {
  if (!points.length)
    return (
      <EmptyState title="No metrics yet">
        The first sample is taken 30 seconds after boot.
      </EmptyState>
    )

  const format = new Intl.DateTimeFormat(
    "en-GB",
    range === "7d"
      ? { weekday: "short", hour: "2-digit" }
      : { hour: "2-digit", minute: "2-digit" },
  )
  const timeFormat = (t: number) => format.format(t)
  const series = (key: Exclude<keyof MetricPoint, "t">) =>
    points.map((point) => ({ t: point.t, value: point[key] }))

  return (
    <>
      <div className="grid gap-3 xl:grid-cols-2">
        <TimeChart
          title="CPU"
          data={series("cpu")}
          format={(value) => `${value.toFixed(0)}%`}
          timeFormat={timeFormat}
        />
        <TimeChart
          title="Memory (RSS)"
          data={series("rss")}
          format={formatBytes}
          timeFormat={timeFormat}
        />
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <TimeChart
          title="Ping"
          data={series("ping")}
          format={(value) => `${Math.round(value)} ms`}
          timeFormat={timeFormat}
        />
        <TimeChart
          title="Commands"
          data={series("commands")}
          format={formatCompact}
          timeFormat={timeFormat}
        />
        <TimeChart
          title="Events"
          data={series("events")}
          format={formatCompact}
          timeFormat={timeFormat}
        />
      </div>
    </>
  )
}

export default function OverviewPage() {
  const [range, setRange] = useState<MetricsRange>("1h")
  const overview = useQuery({
    queryKey: ["overview"],
    queryFn: api.overview,
    refetchInterval: 10_000,
  })
  const metrics = useQuery({
    queryKey: ["metrics", range],
    queryFn: () => api.metrics(range),
    refetchInterval: 30_000,
  })

  return (
    <>
      <PageHeader title="Overview" />
      <QueryView
        query={overview}
        skeleton={<Skeleton className="h-52 w-full" />}
      >
        {(data) => <Summary data={data} />}
      </QueryView>
      <fieldset className="flex gap-1">
        <legend className="sr-only">Time range</legend>
        {ranges.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={value === range ? "secondary" : "ghost"}
            aria-pressed={value === range}
            onClick={() => setRange(value)}
          >
            {value}
          </Button>
        ))}
      </fieldset>
      <QueryView query={metrics}>
        {(points) => <Charts points={points} range={range} />}
      </QueryView>
    </>
  )
}
