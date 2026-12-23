"use client"

import { Menu } from "lucide-react"
import { useState } from "react"
import { Sidebar } from "@/components/docs/Sidebar"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { DocSection } from "@/lib/docs/summary"

export const MobileSidebar = ({ sections }: { sections: DocSection[] }) => {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Menu className="size-4" /> Menu
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 overflow-y-auto">
        <SheetTitle className="mb-4">Documentation</SheetTitle>
        <SheetDescription className="sr-only">
          Documentation pages
        </SheetDescription>
        <Sidebar sections={sections} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
