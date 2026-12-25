import Link from "next/link"
import { Logo } from "@/components/site/Logo"
import { copies, pathOf } from "@/lib/marketing"
import { type Locale, locales, type PageId } from "@/lib/marketing/types"
import { useCases } from "@/lib/marketing/useCases"
import { links } from "@/lib/site"

const columns = [
  {
    title: "Learn",
    items: [
      { label: "Documentation", href: "/docs" },
      { label: "Installation", href: "/docs/installation" },
      { label: "Create a command", href: "/docs/usage/create-a-command" },
    ],
  },
  {
    title: "Service",
    items: [
      { label: "Create a bot", href: "/app" },
      { label: "Pricing", href: "/pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Bot ideas",
    items: useCases.map(({ label, slug }) => ({
      label,
      href: `/bots/${slug}`,
    })),
  },
  {
    title: "Community",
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
}: {
  locale?: Locale
  page?: PageId
}) => (
  <footer className="border-t">
    <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
      <div className="col-span-2 space-y-3 sm:col-span-3 lg:col-span-1">
        <Logo href={pathOf(locale)} />
        <p className="max-w-xs text-sm text-muted-foreground">
          {copies[locale].footer.tagline}
        </p>
      </div>
      {columns.map((column) => (
        <nav key={column.title} aria-label={column.title} lang="en">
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
      aria-label={copies[locale].footer.languages}
      className="container flex flex-wrap gap-x-5 border-t py-5 pr-24 text-sm text-muted-foreground"
    >
      {locales.map((other) => (
        <Link
          key={other}
          href={pathOf(other, page)}
          hrefLang={other}
          lang={other}
          prefetch={false}
          aria-current={other === locale ? "true" : undefined}
          className="py-1.5 hover:text-foreground aria-[current]:font-semibold aria-[current]:text-foreground"
        >
          {copies[other].name}
        </Link>
      ))}
    </nav>
  </footer>
)
