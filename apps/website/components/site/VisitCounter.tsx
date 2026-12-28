"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

let last: string | undefined

const sourceOf = (referrer: string) => {
  if (!URL.canParse(referrer)) return ""
  const { hostname } = new URL(referrer)
  return hostname === location.hostname ? undefined : hostname
}

/** Adds one to the totals of the page, without any identifier */
export function VisitCounter() {
  const path = usePathname()

  useEffect(() => {
    if (path === last) return

    const source = last === undefined ? sourceOf(document.referrer) : undefined
    last = path
    navigator.sendBeacon?.(
      "/api/visit",
      new Blob([JSON.stringify({ path, source })], {
        type: "application/json",
      }),
    )
  }, [path])

  return null
}
