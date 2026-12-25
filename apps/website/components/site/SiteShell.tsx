import type { PropsWithChildren } from "react"
import { SiteFooter } from "@/components/site/SiteFooter"
import { SiteHeader } from "@/components/site/SiteHeader"
import type { Locale, PageId } from "@/lib/marketing/types"

export const SiteShell = ({
  locale = "en",
  page = "home",
  children,
}: PropsWithChildren<{ locale?: Locale; page?: PageId }>) => (
  <div lang={locale} className="flex min-h-svh flex-col">
    <SiteHeader locale={locale} />
    <main className="flex-1">{children}</main>
    <SiteFooter locale={locale} page={page} />
  </div>
)
