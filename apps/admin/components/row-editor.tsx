"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import type * as React from "react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/form"
import { api } from "@/lib/api"
import type { DbColumn, DbRow, DbTable } from "@/lib/types"

interface Draft {
  text: string
  isNull: boolean
}

const toText = (value: unknown) =>
  value === null || value === undefined
    ? ""
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value)

function parse(column: DbColumn, original: unknown, text: string): unknown {
  if (typeof original === "object" && original !== null) return JSON.parse(text)
  if (typeof original === "boolean" || /bool/i.test(column.type)) {
    if (["true", "1"].includes(text)) return true
    if (["false", "0"].includes(text)) return false
    throw new Error(`${column.name} must be true or false`)
  }
  if (
    typeof original === "number" ||
    /int|float|double|decimal|numeric|real/i.test(column.type)
  ) {
    const value = Number(text)
    if (!text.trim() || Number.isNaN(value))
      throw new Error(`${column.name} must be a number`)
    return value
  }
  return text
}

export function RowEditor({
  table,
  row,
  where,
  onClose,
}: {
  table: DbTable
  row: DbRow
  where: DbRow
  onClose: () => void
}) {
  const client = useQueryClient()
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      table.columns.map(({ name }) => [
        name,
        { text: toText(row[name]), isNull: row[name] === null },
      ]),
    ),
  )
  const update = useMutation({
    mutationFn: (values: DbRow) => api.updateRow(table.name, { where, values }),
    onSuccess: () => {
      toast.success("Row updated")
      client.invalidateQueries({ queryKey: ["rows", table.name] })
      onClose()
    },
  })

  function submit(event: React.FormEvent) {
    event.preventDefault()
    try {
      const values: DbRow = {}
      for (const column of table.columns) {
        const { name, primary } = column
        const { text, isNull } = drafts[name]
        const unchanged =
          isNull === (row[name] === null) &&
          (isNull || text === toText(row[name]))
        if (!primary && !unchanged)
          values[name] = isNull ? null : parse(column, row[name], text)
      }
      if (Object.keys(values).length) update.mutate(values)
      else onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid value")
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={`Edit row of ${table.name}`}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          {table.columns.map(({ name, type, primary, nullable }) => {
            const draft = drafts[name]
            const set = (next: Partial<Draft>) =>
              setDrafts({ ...drafts, [name]: { ...draft, ...next } })
            return (
              <div key={name} className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor={`field-${name}`} className="font-medium">
                    {name}{" "}
                    <span className="font-normal text-muted-foreground">
                      {type}
                      {primary && " · primary key"}
                    </span>
                  </label>
                  {nullable && !primary && (
                    <label className="flex items-center gap-1 text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={draft.isNull}
                        onChange={(event) =>
                          set({ isNull: event.target.checked })
                        }
                      />
                      null
                    </label>
                  )}
                </div>
                <Textarea
                  id={`field-${name}`}
                  rows={draft.text.length > 60 ? 3 : 1}
                  disabled={primary || draft.isNull}
                  value={draft.isNull ? "" : draft.text}
                  onChange={(event) => set({ text: event.target.value })}
                />
              </div>
            )
          })}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={update.isPending}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
