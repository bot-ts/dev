"use client"

import { structuredPatch } from "diff"
import { Badge } from "@/components/ui/badge"
import type { SaasJob } from "@/lib/types"
import { cn } from "@/lib/utils"

interface FileDiff {
  path: string
  kind: "added" | "modified" | "deleted"
  lines: { key: string; text: string }[]
  additions: number
  deletions: number
}

function diffFile(
  path: string,
  kind: FileDiff["kind"],
  before: string,
  after: string,
): FileDiff {
  const { hunks } = structuredPatch(path, path, before, after, "", "", {
    context: 3,
  })
  const lines = hunks.flatMap((hunk, h) =>
    [
      `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
      ...hunk.lines,
    ].map((text, i) => ({ key: `${h}:${i}`, text })),
  )
  return {
    path,
    kind,
    lines,
    additions: lines.filter(({ text }) => text.startsWith("+")).length,
    deletions: lines.filter(({ text }) => text.startsWith("-")).length,
  }
}

export function buildDiffs(result: NonNullable<SaasJob["result"]>) {
  const original = new Map(
    result.original?.map((file) => [file.path, file.content]),
  )
  return [
    ...result.files.map((file) => {
      const before = original.get(file.path)
      return diffFile(
        file.path,
        before === undefined ? "added" : "modified",
        before ?? "",
        file.content,
      )
    }),
    ...result.deleted.map((path) =>
      diffFile(path, "deleted", original.get(path) ?? "", ""),
    ),
  ]
}

export function DiffView({ files }: { files: FileDiff[] }) {
  return (
    <div className="flex flex-col gap-2">
      {files.map((file, index) => (
        <details
          key={file.path}
          open={index === 0}
          className="min-w-0 rounded-md border"
        >
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 px-3 py-2 text-sm">
            <span className="min-w-0 break-all font-mono">{file.path}</span>
            <Badge>{file.kind}</Badge>
            <span className="ml-auto font-mono text-xs">
              <span className="text-green-700 dark:text-green-400">
                +{file.additions}
              </span>{" "}
              <span className="text-red-600 dark:text-red-400">
                -{file.deletions}
              </span>
            </span>
          </summary>
          <div className="max-h-96 overflow-auto border-t py-1 font-mono text-xs">
            <div className="w-max min-w-full">
              {file.lines.map((line) => (
                <pre
                  key={line.key}
                  className={cn(
                    "px-3",
                    line.text.startsWith("+") && "bg-green-500/15",
                    line.text.startsWith("-") && "bg-red-500/15",
                    line.text.startsWith("@@") &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  {line.text || " "}
                </pre>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  )
}
