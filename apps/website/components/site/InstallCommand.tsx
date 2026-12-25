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
      className="shrink-0 hover:bg-white/15 hover:text-white"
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

/** Displayed on the brand color */
export const InstallCommand = () => (
  <Tabs defaultValue="npm" className="w-full max-w-md">
    <TabsList className="h-auto gap-1 bg-transparent p-0">
      {Object.keys(commands).map((manager) => (
        <TabsTrigger
          key={manager}
          value={manager}
          className="px-3 py-2 text-white/80 hover:text-white data-[state=active]:bg-white/15 data-[state=active]:text-white data-[state=active]:shadow-none sm:py-1"
        >
          {manager}
        </TabsTrigger>
      ))}
    </TabsList>
    {Object.entries(commands).map(([manager, command]) => (
      <TabsContent key={manager} value={manager}>
        <div className="flex items-center gap-2 rounded-lg bg-black/25 py-1 pl-4 pr-1 text-white">
          <code className="scrollbar-none min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[13px]">
            {command}
          </code>
          <CopyButton text={command} />
        </div>
      </TabsContent>
    ))}
  </Tabs>
)
