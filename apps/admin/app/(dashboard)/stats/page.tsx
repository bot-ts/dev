"use client"

import { useQuery } from "@tanstack/react-query"
import { ArrowDown, ArrowUp } from "lucide-react"
import { useState } from "react"
import { RankingChart } from "@/components/charts"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, Td, Th } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatDate, formatNumber } from "@/lib/format"
import type { UsageStat } from "@/lib/types"
import { cn } from "@/lib/utils"

const columns = [
  { key: "name", label: "Element" },
  { key: "type", label: "Type" },
  { key: "count", label: "Uses" },
  { key: "errors", label: "Errors" },
  { key: "lastUsedAt", label: "Last used" },
] as const

type SortKey = (typeof columns)[number]["key"]

function StatsView({ stats }: { stats: UsageStat[] }) {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: "count",
    desc: true,
  })

  if (!stats.length)
    return (
      <EmptyState title="No usage recorded yet">
        Counters appear once your commands and listeners run.
      </EmptyState>
    )

  const sorted = [...stats].sort((a, b) => {
    const left = a[sort.key] ?? ""
    const right = b[sort.key] ?? ""
    const order =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right))
    return sort.desc ? -order : order
  })

  const top = [...stats]
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map((stat) => ({ label: stat.name, value: stat.count }))

  return (
    <>
      <RankingChart title="Most used elements" data={top} />
      <Card className="p-0">
        <Table>
          <thead>
            <tr>
              {columns.map((column) => (
                <Th
                  key={column.key}
                  aria-sort={
                    sort.key !== column.key
                      ? undefined
                      : sort.desc
                        ? "descending"
                        : "ascending"
                  }
                >
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 hover:text-foreground"
                    onClick={() =>
                      setSort({
                        key: column.key,
                        desc: sort.key === column.key ? !sort.desc : true,
                      })
                    }
                  >
                    {column.label}
                    {sort.key === column.key &&
                      (sort.desc ? (
                        <ArrowDown className="size-3" />
                      ) : (
                        <ArrowUp className="size-3" />
                      ))}
                  </button>
                </Th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((stat) => (
              <tr key={`${stat.type}:${stat.name}`}>
                <Td className="font-medium">{stat.name}</Td>
                <Td>
                  <Badge>{stat.type}</Badge>
                </Td>
                <Td className="tabular-nums">{formatNumber(stat.count)}</Td>
                <Td
                  className={cn(
                    "tabular-nums",
                    stat.errors > 0 && "font-semibold text-destructive",
                  )}
                >
                  {formatNumber(stat.errors)}
                </Td>
                <Td className="whitespace-nowrap text-muted-foreground">
                  {formatDate(stat.lastUsedAt)}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  )
}

export default function StatsPage() {
  const stats = useQuery({
    queryKey: ["stats"],
    queryFn: api.stats,
    refetchInterval: 60_000,
  })

  return (
    <>
      <PageHeader title="Stats" description="Element usage and errors" />
      <QueryView query={stats}>
        {(data) => <StatsView stats={data} />}
      </QueryView>
    </>
  )
}
