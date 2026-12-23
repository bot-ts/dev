"use client"

import type * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Card, CardTitle } from "@/components/ui/card"

const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 }

const tooltipProps = {
  contentStyle: {
    background: "hsl(var(--popover))",
    border: "1px solid hsl(var(--border))",
    borderRadius: 6,
    fontSize: 12,
  },
  labelStyle: { color: "hsl(var(--muted-foreground))" },
  itemStyle: { color: "hsl(var(--popover-foreground))" },
}

function ChartCard({
  title,
  value,
  height,
  children,
}: {
  title: string
  value?: string
  height: number
  children: React.ComponentProps<typeof ResponsiveContainer>["children"]
}) {
  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <CardTitle>{title}</CardTitle>
        {value && <span className="text-sm tabular-nums">{value}</span>}
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export function TimeChart({
  title,
  data,
  format,
  timeFormat,
}: {
  title: string
  data: { t: number; value: number }[]
  format: (value: number) => string
  timeFormat: (t: number) => string
}) {
  const last = data.at(-1)
  return (
    <ChartCard title={title} value={last && format(last.value)} height={180}>
      <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
        <XAxis
          dataKey="t"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickFormatter={timeFormat}
          tick={tick}
          tickLine={false}
          minTickGap={40}
        />
        <YAxis
          width={60}
          tickFormatter={format}
          tick={tick}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          {...tooltipProps}
          labelFormatter={(t) => timeFormat(Number(t))}
          formatter={(value) => [format(Number(value)), title]}
        />
        <Area
          dataKey="value"
          type="monotone"
          stroke="var(--series-1)"
          strokeWidth={2}
          fill="var(--series-1)"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartCard>
  )
}

export function RankingChart({
  title,
  data,
}: {
  title: string
  data: { label: string; value: number }[]
}) {
  return (
    <ChartCard title={title} height={data.length * 32 + 24}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} stroke="hsl(var(--border))" />
        <XAxis type="number" tick={tick} tickLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={140}
          tickFormatter={(label: string) =>
            label.length > 18 ? `${label.slice(0, 17)}…` : label
          }
          interval={0}
          tick={tick}
          tickLine={false}
        />
        <Tooltip {...tooltipProps} cursor={{ fill: "hsl(var(--muted))" }} />
        <Bar
          dataKey="value"
          name="Uses"
          fill="var(--series-1)"
          barSize={16}
          radius={[0, 4, 4, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartCard>
  )
}
