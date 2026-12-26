"use client"

import {
  createContext,
  type PropsWithChildren,
  useContext,
  useMemo,
} from "react"
import { type Message, type Messages, translatorOf } from "@/lib/i18n/translate"
import type { Locale } from "@/lib/marketing/types"

const I18nContext = createContext<{ locale: Locale; messages: Messages }>({
  locale: "en",
  messages: {},
})

export const I18nProvider = ({
  locale,
  messages,
  children,
}: PropsWithChildren<{ locale: Locale; messages: Messages }>) => (
  <I18nContext
    value={useMemo(() => ({ locale, messages }), [locale, messages])}
  >
    {children}
  </I18nContext>
)

export const useLocale = () => useContext(I18nContext).locale

export const useTranslate = () => {
  const { messages } = useContext(I18nContext)
  return useMemo(() => translatorOf(messages), [messages])
}

export const T = ({ text }: { text: Message }) => useTranslate()(text)
