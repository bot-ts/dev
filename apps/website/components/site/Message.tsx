import type { PropsWithChildren } from "react"
import { LogoMark } from "@/components/site/Logo"
import type { ChatLine } from "@/lib/showcase"
import { cn } from "@/lib/utils"

const Rich = ({ text }: { text: string }) =>
  text.split("**").map((part, index) =>
    index % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: static text
      <strong key={index}>{part}</strong>
    ) : (
      part
    ),
  )

export const Message = ({
  line,
  className,
  children,
}: PropsWithChildren<{ line: ChatLine; className?: string }>) => {
  const isBot = line.author === "bot"

  return (
    <li className={cn("flex gap-3", className)}>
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
        {children}
      </div>
    </li>
  )
}
