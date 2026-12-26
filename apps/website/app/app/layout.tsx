import type { Metadata } from "next"
import type { PropsWithChildren } from "react"
import { AppHeader } from "@/components/app/AppHeader"
import { I18nProvider } from "@/components/i18n/I18nProvider"
import { messagesOf } from "@/lib/i18n"
import { getLocale, getTranslate } from "@/lib/i18n/server"
import { requireUser } from "@/lib/session"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslate()
  return {
    title: { default: t("App"), template: "%s - bot.ts" },
    robots: { index: false },
  }
}

export const dynamic = "force-dynamic"

export default async function AppLayout({ children }: PropsWithChildren) {
  const { name, image } = await requireUser()
  const locale = await getLocale()

  return (
    <I18nProvider
      locale={locale}
      messages={messagesOf(locale, ["app", "chrome", "errors", "guide"])}
    >
      <div lang={locale} className="flex min-h-svh flex-col">
        <AppHeader user={{ name, image }} />
        <main className="container flex-1 py-8 sm:py-12">{children}</main>
      </div>
    </I18nProvider>
  )
}
