import Link from "next/link"
import { links } from "@/lib/site"

export const SiteFooter = () => (
  <footer className="border-t">
    <div className="container flex flex-col items-center justify-between gap-4 py-8 text-sm text-muted-foreground sm:flex-row">
      <p>bot.ts, by Ghom. Built on discord.js.</p>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-4">
        <Link href="/docs" className="hover:text-foreground">
          Documentation
        </Link>
        <Link href="/app" prefetch={false} className="hover:text-foreground">
          App
        </Link>
        <a href={links.github} className="hover:text-foreground">
          GitHub
        </a>
        <a href={links.npm} className="hover:text-foreground">
          npm
        </a>
        <a href={links.discord} className="hover:text-foreground">
          Discord
        </a>
      </nav>
    </div>
  </footer>
)
