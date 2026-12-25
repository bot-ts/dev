"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Activity,
  BarChart3,
  Bot,
  Database,
  Layers,
  LogOut,
  MemoryStick,
  Menu,
  Moon,
  Package,
  ScrollText,
  Server,
  Sparkles,
  Sun,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import type * as React from "react"
import { useEffect, useState } from "react"
import { Logo } from "@/components/logo"
import { ErrorState } from "@/components/states"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, api } from "@/lib/api"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Overview", icon: Activity },
  { href: "/stats/", label: "Stats", icon: BarChart3 },
  { href: "/logs/", label: "Logs", icon: ScrollText },
  { href: "/elements/", label: "Elements", icon: Layers },
  { href: "/caches/", label: "Caches", icon: MemoryStick },
  { href: "/guilds/", label: "Guilds", icon: Server },
  { href: "/bot/", label: "Bot profile", icon: Bot },
  { href: "/modules/", label: "Modules", icon: Package },
  { href: "/database/", label: "Database", icon: Database },
  { href: "/ai/", label: "AI Modify", icon: Sparkles },
]

export function useSaasStatus() {
  return useQuery({
    queryKey: ["saas-status"],
    queryFn: api.saasStatus,
    retry: false,
  })
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const saas = useSaasStatus()
  const client = useQueryClient()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()

  const saasAvailable =
    saas.data !== undefined ||
    (saas.isError &&
      !(saas.error instanceof ApiError && saas.error.status === 404))

  async function logout() {
    await api.logout().catch(() => undefined)
    client.clear()
    router.replace("/login/")
  }

  return (
    <>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
        {links
          .filter((link) => link.href !== "/ai/" || saasAvailable)
          .map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || pathname === href.replace(/\/$/, "")
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
                  active && "bg-accent text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            )
          })}
      </nav>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? <Sun /> : <Moon />}
        </Button>
        <Button variant="outline" className="flex-1" onClick={logout}>
          <LogOut />
          Log out
        </Button>
      </div>
    </>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, staleTime: 0 })
  const unauthenticated = me.data?.authenticated === false

  useEffect(() => {
    if (unauthenticated) router.replace("/login/")
  }, [unauthenticated, router])

  if (me.isError)
    return (
      <div className="mx-auto max-w-md p-6">
        <ErrorState error={me.error} onRetry={() => me.refetch()} />
      </div>
    )

  if (!me.data?.authenticated)
    return (
      <div className="p-6">
        <Skeleton className="h-64 w-full" />
      </div>
    )

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-4 overflow-y-auto border-r p-3 md:flex">
        <div className="px-3 pt-2">
          <Logo />
        </div>
        <Navigation />
      </aside>
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b bg-background px-3 py-2 md:hidden">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu />
            </Button>
          </DialogTrigger>
          <DialogContent title="bot.ts dashboard" side="left">
            <Navigation onNavigate={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
        <Logo />
      </header>
      <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
        {children}
      </main>
    </div>
  )
}
