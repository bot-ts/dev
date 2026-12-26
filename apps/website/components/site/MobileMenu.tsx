"use client"

import { Menu } from "lucide-react"
import Link from "next/link"
import { useRef, useState } from "react"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { DiscordIcon, GitHubIcon } from "@/components/site/icons"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { links } from "@/lib/site"

export const MobileMenu = ({
  navigation,
  title,
  create,
}: {
  navigation: { href: string; label: string }[]
  title: string
  create: string
}) => {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          ref={trigger}
          variant="ghost"
          size="icon"
          aria-label={t("Open the menu")}
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        onCloseAutoFocus={(event) => {
          // the default focus scrolls the page away from the anchor
          event.preventDefault()
          trigger.current?.focus({ preventScroll: true })
        }}
        className="flex w-[min(20rem,85vw)] flex-col gap-6"
      >
        <SheetTitle>{title}</SheetTitle>
        <SheetDescription className="sr-only">
          {t("Site navigation")}
        </SheetDescription>
        <nav aria-label={t("Main")} className="-mx-3 flex flex-col">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="rounded-lg px-3 py-3 font-display text-xl font-semibold hover:bg-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button asChild size="lg">
          <Link href="/app" prefetch={false} onClick={close}>
            {create}
          </Link>
        </Button>
        <div className="mt-auto flex flex-col gap-1 border-t pt-4 text-sm text-muted-foreground">
          <a href={links.github} className="flex items-center gap-3 py-2.5">
            <GitHubIcon className="size-5" /> GitHub
          </a>
          <a href={links.discord} className="flex items-center gap-3 py-2.5">
            <DiscordIcon className="size-5" /> {t("Discord server")}
          </a>
        </div>
      </SheetContent>
    </Sheet>
  )
}
