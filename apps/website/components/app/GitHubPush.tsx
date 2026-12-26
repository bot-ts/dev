"use client"

import { useMutation } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { authorizeGitHubAction } from "@/app/app/actions"
import { postJson } from "@/components/app/useStartJob"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { GitHubIcon } from "@/components/site/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export const GitHubPush = ({
  botId,
  linked,
  repo,
  defaultName,
}: {
  botId: string
  linked: boolean
  repo: string | null
  defaultName: string
}) => {
  const router = useRouter()
  const t = useTranslate()
  const [name, setName] = useState(repo?.split("/")[1] ?? defaultName)
  const [isPrivate, setPrivate] = useState(true)
  const [confirm, setConfirm] = useState(false)

  const push = useMutation({
    async mutationFn(overwrite: boolean) {
      const { status, data } = await postJson<{ repo: string; url: string }>(
        `/app/api/bots/${botId}/github`,
        { repo: name, private: isPrivate, overwrite },
      )

      if (status === 409 && data.code === "repo_exists") {
        setConfirm(true)
        const existing = /^(.*) already exists and is not empty$/.exec(
          data.error ?? "",
        )?.[1]
        throw new Error(
          existing
            ? t("{repo} already exists and is not empty", { repo: existing })
            : data.error,
        )
      }

      if (data.code === "github_unlinked") router.refresh()
      if (status !== 200) throw new Error(data.error ?? "The push failed")

      return data
    },
    onSuccess(data) {
      setConfirm(false)
      toast.success(t("Pushed to {repo}", { repo: data.repo }))
      router.refresh()
    },
    onError: (error) => toast.error(t.dynamic(error.message)),
  })

  if (!linked) {
    return (
      <form action={authorizeGitHubAction.bind(null, `/app/bots/${botId}`)}>
        <Button type="submit" variant="outline" className="w-full gap-2">
          <GitHubIcon className="size-4" /> {t("Link GitHub")}
        </Button>
      </form>
    )
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        push.mutate(confirm)
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="repo">{t("Repository name")}</Label>
        <Input
          id="repo"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setConfirm(false)
          }}
          required
          pattern="[A-Za-z0-9._\-]{1,100}"
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="private"
          checked={isPrivate}
          onCheckedChange={(value) => setPrivate(value === true)}
        />
        <Label htmlFor="private">{t("Private repository")}</Label>
      </div>
      <Button
        type="submit"
        variant={confirm ? "destructive" : "outline"}
        disabled={push.isPending}
        className="w-full gap-2"
      >
        {push.isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GitHubIcon className="size-4" />
        )}
        {confirm ? t("Commit on top of it") : t("Push to GitHub")}
      </Button>
      {repo && (
        <a
          href={`https://github.com/${repo}`}
          target="_blank"
          rel="noreferrer"
          className="block truncate text-sm underline"
        >
          {repo}
        </a>
      )}
    </form>
  )
}
