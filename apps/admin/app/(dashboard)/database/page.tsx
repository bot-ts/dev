"use client"

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { RowEditor } from "@/components/row-editor"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select } from "@/components/ui/form"
import { Table, Td, Th } from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatNumber } from "@/lib/format"
import type { DbRow, DbTable } from "@/lib/types"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 20

const display = (value: unknown) =>
  value === null
    ? "null"
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value)

function Rows({ table }: { table: DbTable }) {
  const client = useQueryClient()
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<{ column: string; desc: boolean }>()
  const [editing, setEditing] = useState<DbRow>()
  const orderBy = sort && `${sort.column}${sort.desc ? ":desc" : ""}`
  const primary = table.columns.filter((column) => column.primary)
  const where = (row: DbRow) =>
    Object.fromEntries(primary.map(({ name }) => [name, row[name]]))

  const rows = useQuery({
    queryKey: ["rows", table.name, page, orderBy],
    queryFn: () => api.rows(table.name, { page, pageSize: PAGE_SIZE, orderBy }),
    placeholderData: keepPreviousData,
  })

  const remove = useMutation({
    mutationFn: (row: DbRow) =>
      api.deleteRow(table.name, { where: where(row) }),
    onSuccess: () => {
      toast.success("Row deleted")
      client.invalidateQueries({ queryKey: ["rows", table.name] })
      client.invalidateQueries({ queryKey: ["tables"] })
    },
  })

  return (
    <QueryView query={rows}>
      {(data) => {
        const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE))
        return (
          <Card className="p-0">
            {!primary.length && (
              <p className="px-4 pt-3 text-sm text-muted-foreground">
                Read only: this table has no primary key.
              </p>
            )}
            {data.rows.length ? (
              <Table>
                <thead>
                  <tr>
                    {table.columns.map((column) => (
                      <Th key={column.name}>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 hover:text-foreground"
                          onClick={() => {
                            setPage(1)
                            setSort({
                              column: column.name,
                              desc: sort?.column === column.name && !sort.desc,
                            })
                          }}
                        >
                          {column.name}
                          {sort?.column === column.name &&
                            (sort.desc ? (
                              <ArrowDown className="size-3" />
                            ) : (
                              <ArrowUp className="size-3" />
                            ))}
                        </button>
                      </Th>
                    ))}
                    {primary.length > 0 && (
                      <Th className="sticky right-0 bg-card">
                        <span className="sr-only">Actions</span>
                      </Th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, index) => {
                    const key = primary.length
                      ? JSON.stringify(where(row))
                      : String(index)
                    return (
                      <tr key={key}>
                        {table.columns.map((column) => (
                          <Td
                            key={column.name}
                            title={display(row[column.name])}
                            className={cn(
                              "max-w-64 truncate whitespace-nowrap",
                              row[column.name] === null &&
                                "italic text-muted-foreground",
                            )}
                          >
                            {display(row[column.name])}
                          </Td>
                        ))}
                        {primary.length > 0 && (
                          <Td className="sticky right-0 whitespace-nowrap bg-card text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Edit row"
                              onClick={() => setEditing(row)}
                            >
                              <Pencil />
                            </Button>
                            <ConfirmDialog
                              title="Delete this row?"
                              description={`${table.name} ${key} will be permanently deleted.`}
                              confirmLabel="Delete row"
                              onConfirm={() => remove.mutate(row)}
                              trigger={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label="Delete row"
                                >
                                  <Trash2 />
                                </Button>
                              }
                            />
                          </Td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </Table>
            ) : (
              <p className="p-6 text-center text-sm text-muted-foreground">
                This table is empty.
              </p>
            )}
            <div className="flex items-center justify-between gap-2 p-3 text-sm">
              <span className="text-muted-foreground">
                {formatNumber(data.total)} rows · page {page} / {pages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
            {editing && (
              <RowEditor
                table={table}
                row={editing}
                where={where(editing)}
                onClose={() => setEditing(undefined)}
              />
            )}
          </Card>
        )
      }}
    </QueryView>
  )
}

function Browser({ tables }: { tables: DbTable[] }) {
  const [selected, setSelected] = useState(tables[0]?.name)
  const table = tables.find(({ name }) => name === selected) ?? tables[0]

  if (!table) return <EmptyState title="No table found" />

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor="table"
        className="flex max-w-xs flex-col gap-1.5 text-sm font-medium"
      >
        Table
        <Select
          id="table"
          value={table.name}
          onChange={(event) => setSelected(event.target.value)}
        >
          {tables.map(({ name, count }) => (
            <option key={name} value={name}>
              {name} ({formatNumber(count)})
            </option>
          ))}
        </Select>
      </label>
      <p className="text-sm text-muted-foreground">{table.description}</p>
      <Rows key={table.name} table={table} />
    </div>
  )
}

export default function DatabasePage() {
  const tables = useQuery({ queryKey: ["tables"], queryFn: api.tables })

  return (
    <>
      <PageHeader title="Database" description="Browse and edit your tables" />
      <QueryView query={tables}>
        {(data) => <Browser tables={data} />}
      </QueryView>
    </>
  )
}
