import type { PropsWithChildren } from "react"
import { I18nProvider } from "@/components/i18n/I18nProvider"
import { RememberLocale } from "@/components/i18n/RememberLocale"
import { SiteFooter } from "@/components/site/SiteFooter"
import { SiteHeader } from "@/components/site/SiteHeader"
import { messagesOf } from "@/lib/i18n"
import type { LegalId } from "@/lib/legal/types"
import type { SitePage } from "@/lib/marketing"
import type { Locale } from "@/lib/marketing/types"

export const SiteShell = ({
  locale = "en",
  page = "home",
  legal,
  children,
}: PropsWithChildren<{
  locale?: Locale
  page?: SitePage
  legal?: LegalId
}>) => (
  <I18nProvider locale={locale} messages={messagesOf(locale, ["chrome"])}>
    {locale !== "en" && <RememberLocale locale={locale} />}
    <div lang={locale} className="flex min-h-svh flex-col">
      <SiteHeader locale={locale} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale} page={page} legal={legal} />
    </div>
  </I18nProvider>
)
