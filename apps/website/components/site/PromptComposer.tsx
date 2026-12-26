"use client"

import { useRouter } from "next/navigation"
import { useId, useRef, useState } from "react"
import { Bit } from "@/components/site/Bit"
import { CtaButton } from "@/components/site/Cta"
import { celebrate } from "@/lib/confetti"
import { draft } from "@/lib/draft"
import type { Copy } from "@/lib/marketing/types"

/** Displayed on the brand color. Without JavaScript, the form opens the app with the prompt */
export const PromptComposer = ({
  copy,
  initial = "",
}: {
  copy: Copy["prompt"]
  initial?: string
}) => {
  const id = useId()
  const router = useRouter()
  const textarea = useRef<HTMLTextAreaElement>(null)
  const [prompt, setPrompt] = useState(initial)
  const [focused, setFocused] = useState(false)

  return (
    <form
      action="/app"
      method="get"
      className="relative text-foreground"
      onSubmit={(event) => {
        if (!draft.save(prompt)) return
        event.preventDefault()
        celebrate(event.nativeEvent.submitter)
        router.push("/app")
      }}
    >
      <Bit
        mood={prompt.length > 60 ? "happy" : "idle"}
        gazeX={focused ? ((prompt.length % 48) / 48) * 1.6 - 0.8 : undefined}
        gazeY={focused ? 1 : undefined}
        className="bit-peek absolute -top-[3.4rem] right-6 size-16 sm:-top-[3.9rem] sm:size-[4.5rem]"
      />
      <div className="relative rounded-2xl bg-card p-2 ring-4 ring-white/20 focus-within:ring-amber-300">
        <label htmlFor={id} className="block px-3 pt-2 text-sm font-semibold">
          {copy.label}
        </label>
        <textarea
          ref={textarea}
          id={id}
          name="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required
          minLength={3}
          maxLength={1000}
          rows={Math.max(3, Math.ceil(initial.length / 45))}
          placeholder={copy.placeholder}
          className="block max-h-80 w-full resize-none [field-sizing:content] bg-transparent px-3 py-2 text-lg leading-snug outline-none placeholder:text-muted-foreground"
        />
        <div className="flex flex-col gap-3 p-1 pb-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {copy.ideas.map((idea) => (
              <button
                key={idea.label}
                type="button"
                onClick={() => {
                  setPrompt(idea.prompt)
                  textarea.current?.focus()
                }}
                className="idea rounded-full bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
              >
                {idea.label}
              </button>
            ))}
          </div>
          <CtaButton type="submit" className="shrink-0">
            {copy.submit}
          </CtaButton>
        </div>
      </div>
      <p className="mt-4 text-sm text-white/90">{copy.note}</p>
    </form>
  )
}
