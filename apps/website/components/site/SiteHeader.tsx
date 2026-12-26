import Link from "next/link"
import { ModeToggle } from "@/components/layout/ModeToggle"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { Logo } from "@/components/site/Logo"
import { MobileMenu } from "@/components/site/MobileMenu"
import { Button } from "@/components/ui/button"
import { translator } from "@/lib/i18n"
import { copies, pathOf } from "@/lib/marketing"
import type { Locale } from "@/lib/marketing/types"
import { links } from "@/lib/site"

const navigationOf = (locale: Locale) => {
  const { nav } = copies[locale]
  const home = pathOf(locale)

  return [
    { href: "/docs", label: nav.docs },
    { href: pathOf(locale, "pricing"), label: nav.pricing },
    { href: `${home}#faq`, label: nav.faq },
  ]
}

export const SiteHeader = ({ locale = "en" }: { locale?: Locale }) => {
  const navigation = navigationOf(locale)
  const copy = copies[locale]

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex h-16 items-center gap-2">
        <Logo href={pathOf(locale)} />
        <nav
          aria-label={translator(locale)("Main")}
          className="ml-6 hidden items-center md:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
          >
            <a href={links.github} aria-label="GitHub">
              <GitHubIcon className="size-5" />
            </a>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
          >
            <a href={links.discord} aria-label="Discord">
              <DiscordIcon className="size-5" />
            </a>
          </Button>
          <ModeToggle />
          <Button asChild className="ml-2 hidden md:inline-flex">
            <Link href="/app" prefetch={false}>
              {copy.create}
            </Link>
          </Button>
          <div className="md:hidden">
            <MobileMenu
              navigation={navigation}
              title={copy.nav.menu}
              create={copy.create}
            />
          </div>
        </div>
      </div>
    </header>
  )
}
