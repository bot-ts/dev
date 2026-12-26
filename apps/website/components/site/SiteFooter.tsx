import Link from "next/link"
import { LanguageLinks } from "@/components/site/LanguageLinks"
import { Logo } from "@/components/site/Logo"
import { translator } from "@/lib/i18n"
import type { Translate } from "@/lib/i18n/translate"
import { legalLinks, legalPages } from "@/lib/legal"
import type { LegalId } from "@/lib/legal/types"
import { copies, pathOf, type SitePage } from "@/lib/marketing"
import { type Locale, locales } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"
import { useCaseIds } from "@/lib/marketing/useCases/types"
import { links } from "@/lib/site"

const columnsOf = (locale: Locale, t: Translate) => [
  {
    title: t("Learn"),
    items: [
      { label: t("Documentation"), href: "/docs" },
      { label: t("Installation"), href: "/docs/installation" },
      { label: t("Create a command"), href: "/docs/usage/create-a-command" },
    ],
  },
  {
    title: t("Service"),
    items: [
      { label: t("Create a bot"), href: "/app" },
      { label: copies[locale].nav.pricing, href: pathOf(locale, "pricing") },
      { label: copies[locale].nav.faq, href: `${pathOf(locale)}#faq` },
    ],
  },
  {
    title: t("Bot ideas"),
    items: useCaseIds.map((id) => ({
      label: useCases[locale][id].label,
      href: pathOf(locale, `bots/${id}`),
    })),
  },
  {
    title: t("Community"),
    items: [
      { label: "GitHub", href: links.github },
      { label: "Discord", href: links.discord },
      { label: "npm", href: links.npm },
    ],
  },
]

export const SiteFooter = ({
  locale = "en",
  page = "home",
  legal,
}: {
  locale?: Locale
  page?: SitePage
  legal?: LegalId
}) => (
  <footer className="border-t">
    <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
      <div className="col-span-2 space-y-3 sm:col-span-3 lg:col-span-1">
        <Logo href={pathOf(locale)} />
        <p className="max-w-xs text-sm text-muted-foreground">
          {copies[locale].footer.tagline}
        </p>
      </div>
      {columnsOf(locale, translator(locale)).map((column) => (
        <nav key={column.title} aria-label={column.title}>
          <p className="mb-2 text-sm font-semibold">{column.title}</p>
          <ul className="text-sm text-muted-foreground">
            {column.items.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  prefetch={false}
                  className="inline-block py-1.5 hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <nav
      aria-label={translator(locale)("Legal")}
      className="container flex flex-wrap gap-x-5 border-t py-5 pr-24 text-sm text-muted-foreground"
    >
      {[
        ...legalLinks(locale),
        {
          label: translator(locale)("Withdraw from a contract"),
          href: "/app/withdraw",
        },
      ].map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          className="py-1.5 hover:text-foreground"
        >
          {label}
        </Link>
      ))}
    </nav>
    <LanguageLinks
      label={copies[locale].footer.languages}
      current={locale}
      languages={(legal
        ? legalPages.filter(({ id }) => id === legal)
        : locales.map((other) => ({
            locale: other,
            path: pathOf(other, page),
          }))
      ).map(({ locale: other, path }) => ({
        locale: other,
        name: copies[other].name,
        href: path,
      }))}
    />
  </footer>
)
