import * as de from "@/lib/i18n/messages/de"
import * as es from "@/lib/i18n/messages/es"
import * as fr from "@/lib/i18n/messages/fr"
import * as pt from "@/lib/i18n/messages/pt"
import { type Messages, translatorOf } from "@/lib/i18n/translate"
import type { Locale } from "@/lib/marketing/types"

export type Scope = keyof typeof fr

const dictionaries: Record<Exclude<Locale, "en">, Record<Scope, Messages>> = {
  fr,
  es,
  de,
  pt,
}

const scopes: Scope[] = ["app", "chrome", "errors", "guide", "site"]

/** Only the scopes sent to the browser are worth picking */
export const messagesOf = (
  locale: Locale,
  picked: readonly Scope[] = scopes,
): Messages =>
  locale === "en"
    ? {}
    : Object.assign({}, ...picked.map((scope) => dictionaries[locale][scope]))

export const translator = (locale: Locale) => translatorOf(messagesOf(locale))
