import type { PropsWithChildren } from "react"
import { MobileSidebar } from "@/components/docs/MobileSidebar"
import { Search } from "@/components/docs/Search"
import { Sidebar } from "@/components/docs/Sidebar"
import { SiteShell } from "@/components/site/SiteShell"
import { getSections } from "@/lib/docs/summary"

export default function DocsLayout({ children }: PropsWithChildren) {
  const sections = getSections()

  return (
    <SiteShell>
      <div className="container flex flex-col lg:flex-row lg:gap-10">
        <aside className="sticky top-16 z-30 -mx-4 flex gap-2 border-b bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:z-auto lg:mx-0 lg:block lg:h-[calc(100svh-4rem)] lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:px-0 lg:py-8">
          <div className="lg:hidden">
            <MobileSidebar sections={sections} />
          </div>
          <div className="flex-1 lg:mb-6">
            <Search />
          </div>
          <div className="hidden lg:block">
            <Sidebar sections={sections} />
          </div>
        </aside>
        <div className="min-w-0 flex-1 pt-6 lg:pt-4">{children}</div>
      </div>
    </SiteShell>
  )
}
