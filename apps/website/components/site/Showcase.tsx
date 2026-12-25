"use client"

import { LogoMark } from "@/components/site/Logo"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ChatLine, ShowcaseItem } from "@/lib/showcase"

const Rich = ({ text }: { text: string }) =>
  text.split("**").map((part, index) =>
    index % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: static text
      <strong key={index}>{part}</strong>
    ) : (
      part
    ),
  )

const Message = ({ line }: { line: ChatLine }) => {
  const isBot = line.author === "bot"

  return (
    <li className="flex gap-3">
      {isBot ? (
        <LogoMark className="logo-awake size-9 shrink-0 rounded-full" />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-300 font-display font-bold text-amber-950"
        >
          N
        </span>
      )}
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          {isBot ? "bot.ts" : "Nova"}
          {isBot && (
            <span className="rounded bg-brand px-1 text-[10px] font-bold leading-4 text-white">
              APP
            </span>
          )}
          {line.command && (
            <span className="font-mono text-xs font-normal text-muted-foreground">
              {line.command}
            </span>
          )}
        </p>
        {line.text && (
          <p className="text-[15px] leading-snug">
            <Rich text={line.text} />
          </p>
        )}
        {line.embed && (
          <div className="mt-1.5 rounded-lg bg-secondary px-4 py-3 text-sm">
            <p className="font-semibold">{line.embed.title}</p>
            {line.embed.lines.map((text) => (
              <p key={text} className="text-muted-foreground">
                {text}
              </p>
            ))}
          </div>
        )}
        {line.button && (
          <span className="mt-2 inline-block rounded-md bg-brand px-4 py-1.5 text-sm font-medium text-white">
            {line.button}
          </span>
        )}
      </div>
    </li>
  )
}

export const Showcase = ({
  items,
}: {
  items: (ShowcaseItem & { html: string })[]
}) => (
  <Tabs
    defaultValue={items[0].id}
    className="dark overflow-hidden rounded-2xl bg-background text-foreground"
  >
    <TabsList className="scrollbar-none flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-none border-b bg-transparent p-2">
      {items.map((item) => (
        <TabsTrigger
          key={item.id}
          value={item.id}
          className="shrink-0 rounded-lg px-4 py-2.5 data-[state=active]:bg-secondary data-[state=active]:shadow-none sm:py-2"
        >
          {item.label}
        </TabsTrigger>
      ))}
    </TabsList>
    {items.map((item) => (
      <TabsContent
        key={item.id}
        value={item.id}
        className="mt-0 grid grid-cols-1 data-[state=inactive]:hidden lg:min-h-[31rem] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
      >
        <div className="flex min-w-0 flex-col">
          <p className="flex flex-wrap items-center justify-between gap-x-4 px-4 pt-4 font-mono text-xs text-muted-foreground sm:px-6">
            <span className="min-w-0 truncate">{item.file}</span>
            <span>$ {item.command}</span>
          </p>
          <div
            className="[&_.shiki]:rounded-none [&_.shiki]:border-0 [&_.shiki]:bg-transparent sm:[&_.shiki]:px-6"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: highlighted from constants
            dangerouslySetInnerHTML={{ __html: item.html }}
          />
        </div>
        <div className="border-t bg-card p-4 sm:p-6 lg:border-l lg:border-t-0">
          <p className="mb-5 text-sm font-semibold text-muted-foreground">
            # general
          </p>
          <ul className="space-y-5">
            {item.chat.map((line) => (
              <Message key={`${line.author}${line.text}`} line={line} />
            ))}
          </ul>
        </div>
      </TabsContent>
    ))}
  </Tabs>
)
