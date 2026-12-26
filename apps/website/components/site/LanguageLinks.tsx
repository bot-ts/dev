"use client"

import Link from "next/link"
import { rememberLocale } from "@/lib/i18n/remember"
import type { Locale } from "@/lib/marketing/types"

export const LanguageLinks = ({
  label,
  current,
  languages,
}: {
  label: string
  current: Locale
  languages: { locale: Locale; name: string; href: string }[]
}) => (
  <nav
    aria-label={label}
    className="container flex flex-wrap gap-x-5 border-t py-5 pr-24 text-sm text-muted-foreground"
  >
    {languages.map(({ locale, name, href }) => (
      <Link
        key={locale}
        href={href}
        hrefLang={locale}
        lang={locale}
        prefetch={false}
        onClick={() => rememberLocale(locale)}
        aria-current={locale === current ? "true" : undefined}
        className="py-1.5 hover:text-foreground aria-[current]:font-semibold aria-[current]:text-foreground"
      >
        {name}
      </Link>
    ))}
  </nav>
)
