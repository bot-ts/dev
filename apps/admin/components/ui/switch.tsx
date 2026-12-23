"use client"

import * as Primitive from "@radix-ui/react-switch"
import type * as React from "react"

export function Switch(props: React.ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root
      className="inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted-foreground/40"
      {...props}
    >
      <Primitive.Thumb className="block size-4 rounded-full bg-background shadow transition-transform data-[state=checked]:translate-x-4" />
    </Primitive.Root>
  )
}
