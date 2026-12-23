"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type * as React from "react"
import { useState } from "react"
import { toast } from "sonner"
import { PageHeader, QueryView } from "@/components/states"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input, Select } from "@/components/ui/form"
import { api } from "@/lib/api"
import type {
  ActivityType,
  BotPatch,
  Overview,
  PresenceStatus,
} from "@/lib/types"

const statuses: Record<PresenceStatus, string> = {
  online: "Online",
  idle: "Idle",
  dnd: "Do not disturb",
  invisible: "Invisible",
}

const activityTypes: ActivityType[] = [
  "Playing",
  "Streaming",
  "Listening",
  "Watching",
  "Competing",
  "Custom",
]

const MAX_AVATAR = 8 * 1024 * 1024

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed as children
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  )
}

function ProfileForm({ bot }: { bot: Overview["bot"] }) {
  const client = useQueryClient()
  const currentName = bot.tag.split("#")[0]
  const [username, setUsername] = useState(currentName)
  const [avatar, setAvatar] = useState<string>()
  const [status, setStatus] = useState(bot.status)
  const [activityType, setActivityType] = useState<ActivityType>(
    bot.activity?.type ?? "Playing",
  )
  const [activityName, setActivityName] = useState(bot.activity?.name ?? "")

  const save = useMutation({
    mutationFn: api.patchBot,
    onSuccess: () => {
      toast.success("Profile updated")
      setAvatar(undefined)
      client.invalidateQueries({ queryKey: ["overview"] })
    },
  })

  function pickAvatar(file: File | undefined) {
    if (!file) return
    if (file.size > MAX_AVATAR) {
      toast.error("The avatar must be smaller than 8 MB")
      return
    }
    const reader = new FileReader()
    reader.onload = () => setAvatar(String(reader.result))
    reader.readAsDataURL(file)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const patch: BotPatch = {
      status,
      activity: activityName.trim()
        ? { type: activityType, name: activityName.trim() }
        : null,
    }
    // Discord heavily rate limits username changes, only send real changes
    if (username.trim() !== currentName) patch.username = username.trim()
    if (avatar) patch.avatar = avatar
    save.mutate(patch)
  }

  const preview = avatar ?? bot.avatarURL

  return (
    <Card className="max-w-xl p-5">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {preview ? (
            <img
              src={preview}
              alt="Avatar preview"
              className="size-20 rounded-full bg-muted object-cover"
            />
          ) : (
            <div className="size-20 rounded-full bg-muted" />
          )}
          <Field label="Avatar">
            <Input
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              className="h-auto py-1.5"
              onChange={(event) => pickAvatar(event.target.files?.[0])}
            />
          </Field>
        </div>
        <Field label="Username">
          <Input
            required
            minLength={2}
            maxLength={32}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as PresenceStatus)
            }
          >
            {Object.entries(statuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <Field label="Activity">
            <Select
              value={activityType}
              onChange={(event) =>
                setActivityType(event.target.value as ActivityType)
              }
            >
              {activityTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </Select>
          </Field>
          <Field label="Activity name">
            <Input
              maxLength={128}
              placeholder="Leave empty for none"
              value={activityName}
              onChange={(event) => setActivityName(event.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" disabled={save.isPending} className="self-start">
          {save.isPending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  )
}

export default function BotPage() {
  const overview = useQuery({ queryKey: ["overview"], queryFn: api.overview })

  return (
    <>
      <PageHeader title="Bot profile" description="Identity and presence" />
      <QueryView query={overview}>
        {(data) => <ProfileForm bot={data.bot} />}
      </QueryView>
    </>
  )
}
