"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Play, RefreshCw, Settings2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Input, Select } from "@/components/ui/form"
import { Switch } from "@/components/ui/switch"
import { api } from "@/lib/api"
import type { BotElement, ElementPatch, ElementType, Guild } from "@/lib/types"

const groups: Record<ElementType, string> = {
  command: "Textual commands",
  slash: "Slash commands",
  listener: "Listeners",
  button: "Buttons",
  cron: "Cron jobs",
}

function usePatch(element: BotElement) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: ElementPatch) =>
      api.patchElement(element.type, element.name, patch),
    onSuccess: () => client.invalidateQueries({ queryKey: ["elements"] }),
  })
}

function Overrides({ element }: { element: BotElement }) {
  const guilds = useQuery({ queryKey: ["guilds"], queryFn: api.guilds })
  const [guildId, setGuildId] = useState("")
  const patch = usePatch(element)
  const overrides = Object.entries(element.guildOverrides)
  const nameOf = (id: string) =>
    guilds.data?.find((guild: Guild) => guild.id === id)?.name ?? id
  const set = (id: string, guildEnabled: boolean | null) =>
    patch.mutate({ guildId: id, guildEnabled })

  return (
    <>
      {overrides.length ? (
        <ul className="flex flex-col gap-2">
          {overrides.map(([id, enabled]) => (
            <li key={id} className="flex items-center gap-3 text-sm">
              <span className="min-w-0 flex-1 truncate">{nameOf(id)}</span>
              <Switch
                aria-label={`Enabled in ${nameOf(id)}`}
                checked={enabled}
                onCheckedChange={(value) => set(id, value)}
              />
              <Button variant="ghost" size="sm" onClick={() => set(id, null)}>
                Reset
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          No override: every guild follows the global switch.
        </p>
      )}
      <div className="flex gap-2">
        <Select
          aria-label="Guild"
          value={guildId}
          onChange={(event) => setGuildId(event.target.value)}
        >
          <option value="">Pick a guild…</option>
          {guilds.data
            ?.filter((guild) => !(guild.id in element.guildOverrides))
            .map((guild) => (
              <option key={guild.id} value={guild.id}>
                {guild.name}
              </option>
            ))}
        </Select>
        <Button
          disabled={!guildId || patch.isPending}
          onClick={() => {
            set(guildId, !element.enabled)
            setGuildId("")
          }}
        >
          {element.enabled ? "Disable there" : "Enable there"}
        </Button>
      </div>
    </>
  )
}

function ElementRow({ element }: { element: BotElement }) {
  const patch = usePatch(element)
  const run = useMutation({
    mutationFn: () => api.runCron(element.name),
    onSuccess: () => toast.success(`${element.name} executed`),
  })
  const count = Object.keys(element.guildOverrides).length

  return (
    <li className="flex flex-wrap items-center gap-3 border-t px-4 py-3">
      <div className="min-w-0 flex-1 basis-48">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          <span className="break-all">{element.name}</span>
          {element.native && <Badge>native</Badge>}
        </p>
        <p className="text-sm text-muted-foreground">{element.description}</p>
        {element.file && (
          <p className="break-all font-mono text-xs text-muted-foreground">
            {element.file}
          </p>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        {element.type === "cron" && (
          <Button
            variant="outline"
            size="sm"
            disabled={run.isPending}
            onClick={() => run.mutate()}
          >
            <Play />
            Run
          </Button>
        )}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings2 />
              Guilds{count > 0 && ` (${count})`}
            </Button>
          </DialogTrigger>
          <DialogContent
            title={`${element.name} per guild`}
            description="Overrides take priority over the global switch."
          >
            <Overrides element={element} />
          </DialogContent>
        </Dialog>
        <Switch
          aria-label={`Enable ${element.name} globally`}
          checked={element.enabled}
          disabled={patch.isPending}
          onCheckedChange={(enabled) => patch.mutate({ enabled })}
        />
      </div>
    </li>
  )
}

function ElementList({ elements }: { elements: BotElement[] }) {
  const [search, setSearch] = useState("")
  const needle = search.toLowerCase()
  const filtered = elements.filter((element) =>
    element.name.toLowerCase().includes(needle),
  )

  return (
    <>
      <Input
        aria-label="Search elements"
        placeholder="Search elements…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {!filtered.length && <EmptyState title="No element found" />}
      {(Object.keys(groups) as ElementType[]).map((type) => {
        const items = filtered.filter((element) => element.type === type)
        if (!items.length) return null
        return (
          <Card key={type} className="p-0">
            <CardTitle className="p-4">
              {groups[type]}{" "}
              <span className="text-muted-foreground">({items.length})</span>
            </CardTitle>
            <ul>
              {items.map((element) => (
                <ElementRow key={element.name} element={element} />
              ))}
            </ul>
          </Card>
        )
      })}
    </>
  )
}

export default function ElementsPage() {
  const client = useQueryClient()
  const elements = useQuery({ queryKey: ["elements"], queryFn: api.elements })
  const reload = useMutation({
    mutationFn: api.reloadElements,
    onSuccess: () => {
      toast.success("Elements reloaded")
      client.invalidateQueries({ queryKey: ["elements"] })
    },
  })

  return (
    <>
      <PageHeader title="Elements" description="Feature flags of your bot">
        <Button
          variant="outline"
          size="sm"
          disabled={reload.isPending}
          onClick={() => reload.mutate()}
          title="Development mode only"
        >
          <RefreshCw />
          Reload
        </Button>
      </PageHeader>
      <QueryView query={elements}>
        {(data) => <ElementList elements={data} />}
      </QueryView>
    </>
  )
}
