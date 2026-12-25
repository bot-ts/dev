import Link from "next/link"
import { Logo } from "@/components/site/Logo"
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
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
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

export const SiteFooter = () => (
  <footer className="border-t">
    <div className="container grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <div className="col-span-2 space-y-3 sm:col-span-3 lg:col-span-1">
        <Logo />
        <p className="max-w-xs text-sm text-muted-foreground">
          The most comfortable discord.js framework. Made by Ghom, open source.
        </p>
      </div>
      {columns.map((column) => (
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
  </footer>
)
