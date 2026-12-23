import type { PropsWithChildren } from "react"
import { MobileSidebar } from "@/components/docs/MobileSidebar"
import { Search } from "@/components/docs/Search"
import { Sidebar } from "@/components/docs/Sidebar"
import { getSections } from "@/lib/docs/summary"

export default function DocsLayout({ children }: PropsWithChildren) {
  const sections = getSections()

  return (
    <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:gap-8">
      <aside className="flex gap-2 lg:sticky lg:top-14 lg:block lg:h-[calc(100svh-3.5rem)] lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:py-4">
        <div className="lg:hidden">
          <MobileSidebar sections={sections} />
        </div>
        <div className="flex-1 lg:mb-4">
          <Search />
        </div>
        <div className="hidden lg:block">
          <Sidebar sections={sections} />
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
