"use client"

import { Play } from "lucide-react"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Copy } from "@/lib/marketing/types"
import poster from "./film-poster.jpg"

const VIDEO_ID = "VcO_hb4_btQ"

/** YouTube is only contacted once the visitor opens the film */
export const Film = ({ copy }: { copy: Copy["film"] }) => (
  <Dialog>
    <DialogTrigger className="group relative block w-full overflow-hidden rounded-2xl border bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
      <Image
        src={poster}
        alt=""
        sizes="(min-width: 1024px) 26rem, 100vw"
        className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
      />
      <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lg">
        <Play aria-hidden="true" className="size-4 fill-current" />
        {copy.watch}
      </span>
    </DialogTrigger>
    <DialogContent
      aria-describedby={undefined}
      // the focus would go to the player, which keeps the Escape key for itself
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        ;(event.currentTarget as HTMLElement).focus()
      }}
      className="dark w-[calc(100%-0.5rem)] max-w-5xl gap-3 rounded-2xl p-2 pt-4 text-foreground sm:w-[calc(100%-2rem)] sm:rounded-2xl sm:p-4"
    >
      <DialogTitle className="px-1 pr-10 text-base">{copy.title}</DialogTitle>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
        title={copy.title}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="aspect-video w-full rounded-lg bg-black"
      />
    </DialogContent>
  </Dialog>
)
