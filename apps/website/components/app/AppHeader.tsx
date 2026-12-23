"use client"

import { LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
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
]

export const AppHeader = ({
  user,
}: {
  user: { name?: string | null; image?: string | null }
}) => {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === "/app"
      ? pathname === href || pathname.startsWith("/app/bots")
      : pathname.startsWith(href)

  return (
    <header className="border-b">
      <div className="container flex flex-wrap items-center gap-x-4 py-2">
        <Logo />
        <nav
          aria-label="Application"
          className="order-last flex w-full gap-1 sm:order-none sm:w-auto"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
                isActive(item.href) && "bg-accent text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ModeToggle />
          <UserAvatar user={user} className="size-7" />
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm" className="gap-2">
              <LogOut className="size-4" />
              <span className="sr-only sm:not-sr-only">Sign out</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
