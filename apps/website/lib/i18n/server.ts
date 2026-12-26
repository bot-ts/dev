import { cookies, headers } from "next/headers"
import { cache } from "react"
import { translator } from "@/lib/i18n"
import { isLocale, localeCookie, negotiateLocale } from "@/lib/i18n/locale"

/** Language of the pages without one in their URL: the chosen one, else the browser's */
export const getLocale = cache(async () => {
  const chosen = (await cookies()).get(localeCookie)?.value
  if (isLocale(chosen)) return chosen

  return negotiateLocale((await headers()).get("accept-language"))
})

export const getTranslate = async () => translator(await getLocale())
