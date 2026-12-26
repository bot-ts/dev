"use client"

import { SendHorizontal, X } from "lucide-react"
import { usePathname } from "next/navigation"
import { type SyntheticEvent, useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { AssistantText } from "@/components/site/AssistantText"
import { Bit } from "@/components/site/Bit"
import { CtaButton } from "@/components/site/Cta"
import { Button } from "@/components/ui/button"
import { assistantCopies } from "@/lib/assistant/copy"
import {
  type AssistantMessage,
  MAX_MESSAGES,
  MAX_QUESTION_LENGTH,
  TERMS_VERSION,
} from "@/lib/assistant/terms"
import { celebrate } from "@/lib/confetti"
import { localeOf } from "@/lib/marketing/types"
import { cn } from "@/lib/utils"

const termsKey = "bot-ts:assistant-terms"
const greetedKey = "bot-ts:assistant-greeted"

const read = (storage: () => Storage, key: string) => {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

const write = (storage: () => Storage, key: string, value: string) => {
  try {
    storage().setItem(key, value)
  } catch {}
}

export const Mascot = () => {
  const locale = localeOf(usePathname())
  const copy = assistantCopies[locale]
  const [open, setOpen] = useState(false)
  const [bubble, setBubble] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [question, setQuestion] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const accept = useRef<HTMLButtonElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const request = useRef<AbortController>(null)

  useEffect(() => {
    setAccepted(read(() => localStorage, termsKey) === String(TERMS_VERSION))
    if (read(() => sessionStorage, greetedKey)) return

    const timer = setTimeout(() => {
      setBubble(true)
      write(() => sessionStorage, greetedKey, "1")
    }, 7000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    if (!open) return
    setBubble(false)
    if (accepted) input.current?.focus()
    else accept.current?.focus()
  }, [open, accepted])

  // biome-ignore lint/correctness/useExhaustiveDependencies: follows the conversation
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [messages, busy, error])

  const close = () => {
    // the button cannot take the focus while it is hidden
    flushSync(() => setOpen(false))
    opener.current?.focus()
  }

  const ask = async (text: string) => {
    const content = text.trim()
    if (!content || busy) return

    const history: AssistantMessage[] = [...messages, { role: "user", content }]
    const controller = new AbortController()
    request.current = controller
    setMessages(history)
    setQuestion("")
    setError("")
    setBusy(true)

    let answer = ""
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acceptedTerms: TERMS_VERSION,
          messages: history.slice(-MAX_MESSAGES).map((message) => ({
            ...message,
            content: message.content.slice(0, 8000),
          })),
        }),
        signal: controller.signal,
      })

      if (!response.ok || !response.body) {
        throw new Error(response.status === 429 ? copy.limit : copy.failure)
      }

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader()

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        answer += value
        setMessages([...history, { role: "assistant", content: answer }])
      }
    } catch (cause) {
      if (controller.signal.aborted) return
      setError(
        cause instanceof Error && cause.message === copy.limit
          ? copy.limit
          : copy.failure,
      )
      // the conversation has to alternate: an unanswered question goes back to the input
      if (!answer) {
        setMessages(messages)
        setQuestion(content)
      }
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: SyntheticEvent) => {
    event.preventDefault()
    ask(question)
  }

  const waiting = busy && messages.at(-1)?.role === "user"

  return (
    <div lang={locale}>
      {open && (
        <div
          role="dialog"
          aria-label="Bit"
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="mascot-panel fixed inset-x-3 bottom-3 z-50 flex max-h-[min(38rem,calc(100svh-1.5rem))] flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl sm:left-auto sm:right-6 sm:bottom-6 sm:w-[25rem]"
        >
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
            <Bit
              mood={busy ? "thinking" : "idle"}
              className="size-11 shrink-0 rounded-xl ring-2 ring-white/30"
            />
            <p className="flex-1 font-display text-xl font-bold">Bit</p>
            <button
              type="button"
              onClick={close}
              aria-label={copy.close}
              className="flex size-10 items-center justify-center rounded-lg hover:bg-white/15"
            >
              <X className="size-5" />
            </button>
          </div>

          {accepted ? (
            <>
              <div
                ref={log}
                role="log"
                aria-busy={busy}
                className="min-h-40 flex-1 space-y-3 overflow-y-auto p-4 text-[15px] leading-relaxed"
              >
                <p className="chat-line w-fit rounded-2xl rounded-tl-none bg-muted px-4 py-2.5">
                  {copy.greeting}
                </p>
                {messages.length === 0 && (
                  <div className="flex flex-col items-start gap-2 pt-1">
                    {copy.ideas.map((idea) => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => ask(idea)}
                        className="idea rounded-full border border-primary px-4 py-2 text-left text-sm font-medium text-primary hover:bg-primary hover:text-primary-foreground"
                      >
                        {idea}
                      </button>
                    ))}
                  </div>
                )}
                {messages.map((message, index) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: messages are only appended
                    key={index}
                    className={cn(
                      "chat-line max-w-[90%] rounded-2xl px-4 py-2.5",
                      message.role === "user"
                        ? "ml-auto w-fit whitespace-pre-wrap break-words rounded-br-none bg-brand text-white"
                        : "w-fit rounded-tl-none bg-muted",
                    )}
                  >
                    {message.role === "user" ? (
                      message.content
                    ) : (
                      <AssistantText text={message.content} />
                    )}
                  </div>
                ))}
                {waiting && (
                  <p className="text-sm text-muted-foreground">
                    {copy.thinking}…
                  </p>
                )}
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </div>
              <form onSubmit={submit} className="border-t p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={input}
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        submit(event)
                      }
                    }}
                    rows={2}
                    maxLength={MAX_QUESTION_LENGTH}
                    aria-label={copy.label}
                    placeholder={copy.placeholder}
                    className="min-w-0 flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2 text-base outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    aria-label={copy.send}
                    disabled={busy || !question.trim()}
                  >
                    <SendHorizontal className="size-5" />
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {copy.reminder}
                </p>
              </form>
            </>
          ) : (
            <div className="space-y-4 overflow-y-auto p-5">
              <h2 className="text-xl font-bold">{copy.noticeTitle}</h2>
              {copy.notice.map((text) => (
                <p key={text} className="text-[15px] text-muted-foreground">
                  {text}
                </p>
              ))}
              <CtaButton
                ref={accept}
                type="button"
                className="w-full"
                onClick={(event) => {
                  write(() => localStorage, termsKey, String(TERMS_VERSION))
                  celebrate(event.currentTarget)
                  setAccepted(true)
                }}
              >
                {copy.accept}
              </CtaButton>
            </div>
          )}
        </div>
      )}

      <div
        className={cn(
          "fixed bottom-4 right-4 z-40 flex items-end gap-3 sm:bottom-6 sm:right-6",
          open && "invisible",
        )}
      >
        {bubble && (
          <div className="mascot-panel mb-3 flex max-w-[15rem] items-start gap-1 rounded-2xl rounded-br-none border bg-card py-2 pl-4 pr-1 text-sm font-medium shadow-lg">
            <p className="py-1.5">{copy.bubble}</p>
            <button
              type="button"
              onClick={() => setBubble(false)}
              aria-label={copy.close}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          </div>
        )}
        <button
          ref={opener}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={copy.open}
          aria-expanded={open}
          className="mascot rounded-[1.1rem] ring-4 ring-background focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <Bit
            mood={bubble ? "happy" : "idle"}
            className="bit-bob size-14 rounded-2xl sm:size-16"
          />
        </button>
      </div>
    </div>
  )
}
