"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Download, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/form"
import { api } from "@/lib/api"
import type { BotModule } from "@/lib/types"

function ModuleCard({ module }: { module: BotModule }) {
  const client = useQueryClient()
  const remove = useMutation({
    mutationFn: () => api.removeModule(module.name),
    onSuccess: ({ restartRequired }) => {
      toast.success(`${module.name} removed`, {
        description: restartRequired
          ? "Restart the bot to unload the module"
          : undefined,
      })
      client.invalidateQueries({ queryKey: ["modules"] })
    },
  })

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="break-all font-semibold">{module.name}</h2>
        <Badge>v{module.version}</Badge>
      </div>
      {module.packageName && (
        <p className="break-all font-mono text-xs text-muted-foreground">
          {module.packageName}
        </p>
      )}
      <p className="text-sm text-muted-foreground">{module.description}</p>
      <div className="mt-auto pt-1">
        <ConfirmDialog
          title={`Remove ${module.name}?`}
          description="Its files are deleted from your project."
          confirmLabel="Remove module"
          onConfirm={() => remove.mutate()}
          trigger={
            <Button variant="outline" size="sm" disabled={remove.isPending}>
              <Trash2 />
              {remove.isPending ? "Removing…" : "Remove"}
            </Button>
          }
        />
      </div>
    </Card>
  )
}

export default function ModulesPage() {
  const client = useQueryClient()
  const [packageName, setPackageName] = useState("")
  const modules = useQuery({ queryKey: ["modules"], queryFn: api.modules })
  const install = useMutation({
    mutationFn: api.installModule,
    onSuccess: ({ restartRequired }, name) => {
      toast.success(`${name} installed`, {
        description: restartRequired
          ? "Restart the bot to load the module"
          : undefined,
      })
      setPackageName("")
      client.invalidateQueries({ queryKey: ["modules"] })
    },
  })

  return (
    <>
      <PageHeader title="Modules" description="Extend your bot" />
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault()
          install.mutate(packageName.trim())
        }}
      >
        <Input
          aria-label="Package name"
          placeholder="@ghom/bot.ts-module-ai-assistant"
          value={packageName}
          onChange={(event) => setPackageName(event.target.value)}
        />
        <Button
          type="submit"
          disabled={!packageName.trim() || install.isPending}
        >
          <Download />
          {install.isPending ? "Installing…" : "Install"}
        </Button>
      </form>
      <QueryView query={modules}>
        {(data) =>
          data.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.map((module) => (
                <ModuleCard key={module.name} module={module} />
              ))}
            </div>
          ) : (
            <EmptyState title="No module installed">
              Install one by its npm package name.
            </EmptyState>
          )
        }
      </QueryView>
    </>
  )
}
