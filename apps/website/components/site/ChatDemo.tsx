"use client"

import { useState } from "react"
import { Message } from "@/components/site/Message"
import { celebrate } from "@/lib/confetti"
import type { ChatLine } from "@/lib/marketing/types"

/** A Discord channel whose bot answers when its button is pressed */
export const ChatDemo = ({
  channel,
  lines,
}: {
  channel: string
  lines: ChatLine[]
}) => {
  const [pressed, setPressed] = useState<ChatLine["button"][]>([])

  return (
    <div className="dark rounded-2xl bg-background p-4 text-foreground sm:p-6">
      <p className="mb-5 border-b pb-4 text-sm font-semibold text-muted-foreground">
        # {channel}
      </p>
      <ul className="space-y-5" aria-live="polite">
        {lines.map(({ button, ...line }, index) => (
          <Message
            key={`${line.author}${line.text ?? line.embed?.title}`}
            line={line}
            className={`chat-line chat-line-${index + 1}`}
          >
            {button && (
              <button
                type="button"
                disabled={pressed.includes(button)}
                onClick={(event) => {
                  celebrate(event.currentTarget)
                  setPressed((all) => [...all, button])
                }}
                className="demo-button mt-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:brightness-110 disabled:opacity-60"
              >
                {button.label}
              </button>
            )}
          </Message>
        ))}
        {pressed.map(
          (button) =>
            button && (
              <Message
                key={button.label}
                line={{ author: "bot", text: button.reply }}
                className="chat-line"
              />
            ),
        )}
      </ul>
    </div>
  )
}
