"use client"

import { Loader2, Sparkles } from "lucide-react"
import { useEffect, useState } from "react"
import { useStartJob } from "@/components/app/useStartJob"
import { useTranslate } from "@/components/i18n/I18nProvider"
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
import { draft } from "@/lib/draft"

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

export const NewBotForm = ({
  price,
  initialPrompt = "",
}: {
  price: string
  initialPrompt?: string
}) => {
  const [prompt, setPrompt] = useState(initialPrompt)
  const [runtime, setRuntime] = useState("node")
  const [packageManager, setPackageManager] = useState("npm")
  const [database, setDatabase] = useState("auto")
  const [prefix, setPrefix] = useState("")
  const start = useStartJob("/app/api/jobs")
  const t = useTranslate()

  useEffect(() => {
    const saved = draft.read()
    if (saved) setPrompt((current) => current || saved)
  }, [])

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
      className="overflow-hidden rounded-2xl border border-input bg-card focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
      onSubmit={(event) => {
        event.preventDefault()
        draft.clear()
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
      <Label htmlFor="prompt" className="sr-only">
        {t("Describe your bot")}
      </Label>
      <Textarea
        id="prompt"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        required
        minLength={3}
        maxLength={10_000}
        rows={5}
        className="resize-none rounded-none border-0 bg-transparent p-5 text-base focus-visible:ring-0 sm:p-6 sm:text-lg"
        placeholder={t(
          "A bot with a coin economy: daily reward, balance, leaderboard and a shop with buttons.",
        )}
      />
      <div className="grid grid-cols-2 gap-3 border-t p-5 sm:px-6 md:grid-cols-4">
        <Choice
          id="runtime"
          label={t("Runtime")}
          value={runtime}
          onChange={selectRuntime}
          options={runtimes}
        />
        <Choice
          id="package-manager"
          label={t("Package manager")}
          value={packageManager}
          onChange={setPackageManager}
          options={packageManagers}
          disabled={runtime === "deno"}
        />
        <Choice
          id="database"
          label={t("Database")}
          value={database}
          onChange={setDatabase}
          options={databases.map((option) =>
            option.value === "auto"
              ? { ...option, label: t("Automatic") }
              : option,
          )}
        />
        <div className="space-y-1.5">
          <Label htmlFor="prefix">{t("Prefix")}</Label>
          <Input
            id="prefix"
            value={prefix}
            onChange={(event) => setPrefix(event.target.value)}
            maxLength={5}
            placeholder={t("Automatic")}
          />
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t bg-muted p-5 sm:flex-row sm:items-center sm:px-6">
        <Button
          type="submit"
          size="lg"
          disabled={start.isPending}
          className="gap-2"
        >
          {start.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {t("Create the bot")}
        </Button>
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{price}</p>
          <p>
            {t("Never paste your Discord token, it goes in your .env file.")}
          </p>
        </div>
      </div>
    </form>
  )
}
