"use client"

import { useQuery } from "@tanstack/react-query"
import { PageHeader, QueryView } from "@/components/states"
import { Card, CardTitle } from "@/components/ui/card"
import { Table, Td, Th } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatNumber } from "@/lib/format"

function CacheTable({
  title,
  entries,
}: {
  title: string
  entries: Record<string, number>
}) {
  const sorted = Object.entries(entries).sort(([, a], [, b]) => b - a)

  return (
    <Card className="p-0">
      <CardTitle className="p-4 pb-2">{title}</CardTitle>
      {sorted.length ? (
        <Table>
          <thead>
            <tr>
              <Th>Cache</Th>
              <Th className="text-right">Entries</Th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(([name, size]) => (
              <tr key={name}>
                <Td>{name}</Td>
                <Td className="text-right tabular-nums">
                  {formatNumber(size)}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <p className="p-4 pt-0 text-sm text-muted-foreground">
          Nothing cached.
        </p>
      )}
    </Card>
  )
}

export default function CachesPage() {
  const caches = useQuery({
    queryKey: ["caches"],
    queryFn: api.caches,
    refetchInterval: 15_000,
  })

  return (
    <>
      <PageHeader title="Caches" description="discord.js and ORM cache sizes" />
      <QueryView query={caches}>
        {(data) => (
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <CacheTable title="discord.js" entries={data.discord} />
            <CacheTable title="ORM" entries={data.orm} />
          </div>
        )}
      </QueryView>
    </>
  )
}
