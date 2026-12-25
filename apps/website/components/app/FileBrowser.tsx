"use client"

import { ChevronDown } from "lucide-react"
import type { PropsWithChildren } from "react"
import { useState } from "react"
import { FileTree } from "@/components/app/FileTree"
import { useTranslate } from "@/components/i18n/I18nProvider"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

/** The tree is beside the code on large screens, in a sheet on small ones */
export const FileBrowser = ({
  botId,
  paths,
  selected,
  children,
}: PropsWithChildren<{ botId: string; paths: string[]; selected: string }>) => {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const tree = (
    <FileTree
      paths={paths}
      selected={selected}
      href={(path) => `/app/bots/${botId}?file=${encodeURIComponent(path)}`}
      onNavigate={() => setOpen(false)}
    />
  )

  return (
    <div className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="hidden max-h-[75svh] overflow-auto border-r p-2 md:block">
        {tree}
      </div>
      <div className="flex min-w-0 flex-col">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="flex h-12 items-center gap-2 border-b px-4 font-mono text-sm md:hidden">
            <span className="min-w-0 truncate">{selected}</span>
            <ChevronDown className="ml-auto size-4 shrink-0" />
            <span className="sr-only">{t("Choose a file")}</span>
          </SheetTrigger>
          <SheetContent side="left" className="w-[85vw] overflow-y-auto p-4">
            <SheetTitle className="mb-3">{t("Files")}</SheetTitle>
            <SheetDescription className="sr-only">
              {t("Files of the bot")}
            </SheetDescription>
            {tree}
          </SheetContent>
        </Sheet>
        <p className="hidden truncate border-b px-4 py-3 font-mono text-sm text-muted-foreground md:block">
          {selected}
        </p>
        {children}
      </div>
    </div>
  )
}
