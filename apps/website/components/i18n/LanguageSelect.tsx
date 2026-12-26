"use client"

import { Languages } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLocale, useTranslate } from "@/components/i18n/I18nProvider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { isLocale } from "@/lib/i18n/locale"
import { rememberLocale } from "@/lib/i18n/remember"
import { type Locale, locales } from "@/lib/marketing/types"

const names: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
  pt: "Português",
}

export const LanguageSelect = () => {
  const t = useTranslate()
  const locale = useLocale()
  const { refresh } = useRouter()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("Language")}>
          <Languages className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (!isLocale(value)) return
            rememberLocale(value)
            refresh()
          }}
        >
          {locales.map((other) => (
            <DropdownMenuRadioItem key={other} value={other} lang={other}>
              {names[other]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
