"use client"

import { LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { LanguageSelect } from "@/components/i18n/LanguageSelect"
import { ModeToggle } from "@/components/layout/ModeToggle"
import { Logo } from "@/components/site/Logo"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/ui/user-avatar"
import { signOutAction } from "@/lib/auth.actions"
import { cn } from "@/lib/utils"

const items = [
  { href: "/app", label: "Bots" },
  { href: "/app/billing", label: "Billing" },
  { href: "/app/account", label: "Account" },
] as const

export const AppHeader = ({
  user,
  admin,
}: {
  user: { name?: string | null; image?: string | null }
  admin: boolean
}) => {
  const t = useTranslate()
  const pathname = usePathname()

  const links = [
    ...items.map(({ href, label }) => ({ href, label: t(label) })),
    ...(admin ? [{ href: "/app/admin", label: "Admin" }] : []),
  ]

  const isActive = (href: string) =>
    href === "/app"
      ? pathname === href || pathname.startsWith("/app/bots")
      : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container flex flex-wrap items-center gap-x-6 pt-2 sm:h-16 sm:pt-0">
        <Logo />
        <nav
          aria-label={t("Application")}
          className="order-last -mx-3 flex w-full sm:order-none sm:mx-0 sm:h-full sm:w-auto"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex items-center border-b-2 border-transparent px-3 py-3 text-sm font-medium text-muted-foreground hover:text-foreground",
                isActive(item.href) && "border-primary text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSelect />
          <ModeToggle />
          <UserAvatar user={user} className="size-7" />
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2">
              <LogOut className="size-4" />
              <span className="sr-only sm:not-sr-only">{t("Sign out")}</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
