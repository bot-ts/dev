"use client"

import { Loader2, Sparkles } from "lucide-react"
import { useState } from "react"
import { useStartJob } from "@/components/app/useStartJob"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export const ModifyForm = ({
  botId,
  price,
}: {
  botId: string
  price: string
}) => {
  const [prompt, setPrompt] = useState("")
  const start = useStartJob("/app/api/jobs")

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        start.mutate({ type: "modify", botId, prompt })
      }}
    >
      <Label htmlFor="modification" className="sr-only">
        Modification
      </Label>
      <Textarea
        id="modification"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        required
        minLength={3}
        maxLength={10_000}
        rows={3}
        placeholder="Add a /leaderboard command showing the 10 richest members."
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={start.isPending} className="gap-2">
          {start.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          Apply
        </Button>
        <p className="text-sm text-muted-foreground">{price}</p>
      </div>
    </form>
  )
}
