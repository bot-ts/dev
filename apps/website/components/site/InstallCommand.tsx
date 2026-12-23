"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const commands = {
  npm: "npx @ghom/bot.ts-cli new",
  bun: "bunx @ghom/bot.ts-cli new",
  pnpm: "pnpm dlx @ghom/bot.ts-cli new",
}

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false)

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Copy command"
      className="shrink-0"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </Button>
  )
}

export const InstallCommand = () => (
  <Tabs defaultValue="npm" className="w-full max-w-md text-left">
    <TabsList>
      {Object.keys(commands).map((manager) => (
        <TabsTrigger key={manager} value={manager}>
          {manager}
        </TabsTrigger>
      ))}
    </TabsList>
    {Object.entries(commands).map(([manager, command]) => (
      <TabsContent key={manager} value={manager}>
        <div className="flex items-center gap-2 rounded-lg border bg-muted/50 py-1 pl-4 pr-1">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px]">
            {command}
          </code>
          <CopyButton text={command} />
        </div>
      </TabsContent>
    ))}
  </Tabs>
)
