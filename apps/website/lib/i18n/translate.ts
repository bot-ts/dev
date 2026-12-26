import type { app } from "@/lib/i18n/messages/fr/app"
import type { chrome } from "@/lib/i18n/messages/fr/chrome"
import type { errors } from "@/lib/i18n/messages/fr/errors"
import type { guide } from "@/lib/i18n/messages/fr/guide"
import type { site } from "@/lib/i18n/messages/fr/site"

/** The English text is the key: English needs no dictionary and is the fallback. */
export type Message =
  | keyof typeof app
  | keyof typeof chrome
  | keyof typeof errors
  | keyof typeof guide
  | keyof typeof site

export type Messages = Readonly<Record<string, string>>

export type Values = Readonly<Record<string, string | number>>

export interface Translate {
  (text: Message, values?: Values): string
  /** For a text only known at runtime, such as an error answered by the API */
  dynamic: (text: string) => string
}

const fill = (text: string, values: Values) =>
  text.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match))

export const translatorOf = (messages: Messages): Translate =>
  Object.assign(
    (text: Message, values: Values = {}) =>
      fill(messages[text] ?? text, values),
    { dynamic: (text: string) => messages[text] ?? text },
  )
