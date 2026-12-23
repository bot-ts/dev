import Link from "next/link"
import { ModeToggle } from "@/components/layout/ModeToggle"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { Logo } from "@/components/site/Logo"
import { links } from "@/lib/site"

const linkClass =
  "rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground sm:px-3"

export const SiteHeader = () => (
  <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
    <div className="container flex h-14 items-center justify-between gap-2">
      <Logo />
      <nav aria-label="Main" className="flex items-center sm:gap-1">
        <Link href="/docs" className={linkClass}>
          Docs
        </Link>
        <Link href="/app" prefetch={false} className={linkClass}>
          App
        </Link>
        <a href={links.github} className={linkClass} aria-label="GitHub">
          <GitHubIcon className="size-5" />
        </a>
        <a href={links.discord} className={linkClass} aria-label="Discord">
          <DiscordIcon className="size-5" />
        </a>
        <ModeToggle />
      </nav>
    </div>
  </header>
)
