"use client"

import Link from "next/link"
import type { ComponentProps } from "react"
import { celebrate } from "@/lib/confetti"
import { cn } from "@/lib/utils"

const styles =
  "cta inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-center font-display text-lg font-bold"

/** Main call to action: a key that goes down, with confetti */
export const CtaLink = ({
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) => (
  <Link
    prefetch={false}
    {...props}
    className={cn(styles, className)}
    onClick={(event) => celebrate(event.currentTarget)}
  >
    <span>{children}</span>
  </Link>
)

export const CtaButton = ({
  className,
  children,
  ...props
}: ComponentProps<"button">) => (
  <button {...props} className={cn(styles, className)}>
    <span>{children}</span>
  </button>
)
