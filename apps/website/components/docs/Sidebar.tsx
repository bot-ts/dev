"use client"

import { ExternalLink } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { DocSection } from "@/lib/docs/summary"
import { cn } from "@/lib/utils"

export const Sidebar = ({
  sections,
  onNavigate,
}: {
  sections: DocSection[]
  onNavigate?: () => void
}) => {
  const pathname = usePathname()

  return (
    <nav aria-label="Documentation" className="space-y-6 text-sm lg:-mx-3">
      {sections.map((section) => (
        <div key={section.title ?? "root"}>
          {section.title && (
            <p className="mb-1 px-3 font-display text-base font-bold">
              {section.title}
            </p>
          )}
          <ul>
            {section.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-2.5 lg:py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground",
                    pathname === item.href &&
                      "bg-primary/10 font-medium text-primary",
                  )}
                >
                  {item.title}
                  {item.href.startsWith("http") && (
                    <ExternalLink className="size-3" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
