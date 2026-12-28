import { CircleCheck, TriangleAlert } from "lucide-react"
import type { ReactNode } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

export function Tile({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}

export function Check({
  label,
  value,
  ok,
}: {
  label: string
  value: string
  /** Undefined for a plain information */
  ok?: boolean
}) {
  return (
    <li className="flex items-start gap-3 px-5 py-3 text-sm">
      <span className="flex-1">{label}</span>
      <span className="text-right text-muted-foreground">{value}</span>
      {ok === undefined ? (
        <span className="size-5 shrink-0" />
      ) : ok ? (
        <CircleCheck
          role="img"
          aria-label="En ordre"
          className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
        />
      ) : (
        <TriangleAlert
          role="img"
          aria-label="À vérifier"
          className="size-5 shrink-0 text-destructive"
        />
      )}
    </li>
  )
}

export function Ranking({
  title,
  rows,
}: {
  title: string
  rows: { name: string; value: number }[]
}) {
  const max = rows[0]?.value ?? 1

  return (
    <div className="min-w-0 rounded-2xl border bg-card p-5">
      <h3 className="font-sans font-medium">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Rien ce mois-ci.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {rows.map(({ name, value }) => (
            <li key={name} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="truncate" title={name}>
                  {name}
                </span>
                <span className="tabular-nums">
                  {value.toLocaleString("fr")}
                </span>
              </div>
              <div
                className="mt-1 h-1.5 min-w-0.5 rounded-r bg-primary"
                style={{ width: `${(value / max) * 100}%` }}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export function DataTable({
  columns,
  rows,
}: {
  columns: string[]
  rows: { id: string; cells: ReactNode[] }[]
}) {
  if (!rows.length) {
    return <p className="p-5 text-sm text-muted-foreground">Aucune donnée.</p>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead
              key={column}
              className="whitespace-nowrap first:pl-5 last:pr-5"
            >
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, cells }) => (
          <TableRow key={id}>
            {columns.map((column, index) => (
              <TableCell
                key={column}
                className="whitespace-nowrap first:pl-5 last:pr-5"
              >
                {cells[index]}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
