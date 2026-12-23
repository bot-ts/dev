"use client"

import { Loader2, Sparkles } from "lucide-react"
import { useState } from "react"
import { useStartJob } from "@/components/app/useStartJob"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const runtimes = [
  { value: "node", label: "Node.js" },
  { value: "bun", label: "Bun" },
  { value: "deno", label: "Deno" },
]

const databases = [
  { value: "auto", label: "Automatic" },
  { value: "sqlite3", label: "SQLite" },
  { value: "pg", label: "PostgreSQL" },
  { value: "mysql2", label: "MySQL" },
]

function Choice({
  id,
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => unknown
  options: { value: string; label: string }[]
  disabled?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export const NewBotForm = ({ price }: { price: string }) => {
  const [prompt, setPrompt] = useState("")
  const [runtime, setRuntime] = useState("node")
  const [packageManager, setPackageManager] = useState("npm")
  const [database, setDatabase] = useState("auto")
  const [prefix, setPrefix] = useState("")
  const start = useStartJob("/app/api/jobs")

  const selectRuntime = (value: string) => {
    setRuntime(value)
    setPackageManager(
      value === "node" ? "npm" : value === "bun" ? "bun" : "deno",
    )
  }

  const packageManagers = (
    runtime === "deno" ? ["deno"] : ["npm", "yarn", "pnpm", "bun"]
  ).map((value) => ({ value, label: value }))

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        start.mutate({
          type: "create",
          prompt,
          runtime,
          packageManager,
          database,
          prefix: prefix || undefined,
        })
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="prompt">Describe your bot</Label>
        <Textarea
          id="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          required
          minLength={3}
          maxLength={10_000}
          rows={4}
          placeholder="A bot with a coin economy: daily reward, balance, leaderboard and a shop with buttons."
        />
        <p className="text-xs text-muted-foreground">
          Never paste your Discord token here, you will add it to the .env file
          of your bot.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Choice
          id="runtime"
          label="Runtime"
          value={runtime}
          onChange={selectRuntime}
          options={runtimes}
        />
        <Choice
          id="package-manager"
          label="Package manager"
          value={packageManager}
          onChange={setPackageManager}
          options={packageManagers}
          disabled={runtime === "deno"}
        />
        <Choice
          id="database"
          label="Database"
          value={database}
          onChange={setDatabase}
          options={databases}
        />
        <div className="space-y-1.5">
          <Label htmlFor="prefix">Prefix</Label>
          <Input
            id="prefix"
            value={prefix}
            onChange={(event) => setPrefix(event.target.value)}
            maxLength={5}
            placeholder="Automatic"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={start.isPending} className="gap-2">
          {start.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          Create the bot
        </Button>
        <p className="text-sm text-muted-foreground">{price}</p>
      </div>
    </form>
  )
}
