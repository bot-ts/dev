"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { LogOut } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { EmptyState, PageHeader, QueryView } from "@/components/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { api } from "@/lib/api"
import { formatDate, formatNumber } from "@/lib/format"
import type { Guild } from "@/lib/types"

function GuildCard({ guild }: { guild: Guild }) {
  const client = useQueryClient()
  const leave = useMutation({
    mutationFn: () => api.leaveGuild(guild.id),
    onSuccess: () => {
      toast.success(`Left ${guild.name}`)
      client.invalidateQueries({ queryKey: ["guilds"] })
    },
  })

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {guild.iconURL ? (
          <img src={guild.iconURL} alt="" className="size-11 rounded-full" />
        ) : (
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted font-semibold"
          >
            {guild.name.slice(0, 2).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="truncate font-semibold">{guild.name}</h2>
          <p className="text-sm text-muted-foreground">
            {formatNumber(guild.memberCount)} members
          </p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Joined {formatDate(guild.joinedAt)}
      </p>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground">
          {guild.permissions.length} permissions
        </summary>
        <div className="mt-2 flex flex-wrap gap-1">
          {guild.permissions.map((permission) => (
            <Badge key={permission}>{permission}</Badge>
          ))}
        </div>
      </details>
      <div className="mt-auto">
        <ConfirmDialog
          title={`Leave ${guild.name}?`}
          description="The bot will need a new invitation to come back."
          confirmLabel="Leave guild"
          onConfirm={() => leave.mutate()}
          trigger={
            <Button variant="outline" size="sm" disabled={leave.isPending}>
              <LogOut />
              Leave
            </Button>
          }
        />
      </div>
    </Card>
  )
}

export default function GuildsPage() {
  const guilds = useQuery({ queryKey: ["guilds"], queryFn: api.guilds })

  return (
    <>
      <PageHeader title="Guilds" description="Servers your bot belongs to" />
      <QueryView query={guilds}>
        {(data) =>
          data.length ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.map((guild) => (
                <GuildCard key={guild.id} guild={guild} />
              ))}
            </div>
          ) : (
            <EmptyState title="The bot is not in any guild" />
          )
        }
      </QueryView>
    </>
  )
}
