import { localeCookie } from "@/lib/i18n/locale"
import type { Locale } from "@/lib/marketing/types"

export const rememberLocale = (locale: Locale) => {
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available everywhere
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`
}
