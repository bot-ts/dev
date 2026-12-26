"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"

import { LogoMark } from "@/components/site/Logo"
import { Button } from "@/components/ui/button"
import { isLocale, localeCookie, negotiateLocale } from "@/lib/i18n/locale"
import type { Locale } from "@/lib/marketing/types"

const texts: Record<Locale, { title: string; home: string; docs: string }> = {
  en: {
    title: "This page does not exist",
    home: "Back home",
    docs: "Read the docs",
  },
  fr: {
    title: "Cette page n’existe pas",
    home: "Retour à l’accueil",
    docs: "Lire la documentation",
  },
  es: {
    title: "Esta página no existe",
    home: "Volver al inicio",
    docs: "Leer la documentación",
  },
  de: {
    title: "Diese Seite gibt es nicht",
    home: "Zur Startseite",
    docs: "Zur Dokumentation",
  },
  pt: {
    title: "Esta página não existe",
    home: "Voltar ao início",
    docs: "Ler a documentação",
  },
}

// Reading the cookie on the server would make every page dynamic
const browserLocale = (): Locale => {
  const candidates = [
    location.pathname.split("/")[1],
    document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${localeCookie}=`))
      ?.slice(localeCookie.length + 1),
  ]
  return (
    candidates.find(isLocale) ?? negotiateLocale(navigator.languages.join(","))
  )
}

const subscribe = () => () => {}

export default function NotFound() {
  const locale = useSyncExternalStore<Locale>(
    subscribe,
    browserLocale,
    () => "en",
  )
  const text = texts[locale]

  return (
    <main
      lang={locale}
      className="flex min-h-svh flex-col items-center justify-center gap-6 bg-brand p-6 text-center text-white"
    >
      <LogoMark className="logo-awake size-32" />
      <h1 className="text-balance text-4xl font-extrabold sm:text-6xl">
        {text.title}
      </h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          asChild
          size="lg"
          className="bg-white text-blue-700 hover:bg-white/90"
        >
          <Link href={locale === "en" ? "/" : `/${locale}`}>{text.home}</Link>
        </Button>
        <Button
          asChild
          size="lg"
          className="bg-white/15 text-white hover:bg-white/25"
        >
          <Link href="/docs">{text.docs}</Link>
        </Button>
      </div>
    </main>
  )
}
