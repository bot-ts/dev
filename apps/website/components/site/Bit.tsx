"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export type Mood = "idle" | "thinking" | "happy"

/** The character of the logo, alive: its eyes follow the pointer, or the given gaze (-1 to 1) */
export const Bit = ({
  mood = "idle",
  gazeX,
  gazeY = 0,
  className,
}: {
  mood?: Mood
  gazeX?: number
  gazeY?: number
  className?: string
}) => {
  const svg = useRef<SVGSVGElement>(null)
  const eyes = useRef<SVGGElement>(null)

  useEffect(() => {
    const look = (x: number, y: number) => {
      eyes.current?.style.setProperty(
        "transform",
        `translate(${x * 4}px, ${y * 3}px)`,
      )
    }

    if (gazeX !== undefined) {
      look(gazeX, gazeY)
      return
    }

    let frame = 0
    const follow = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = svg.current?.getBoundingClientRect()
        if (!box) return
        const x = event.clientX - (box.left + box.width / 2)
        const y = event.clientY - (box.top + box.height / 2)
        const distance = Math.max(Math.hypot(x, y), 160)
        look(x / distance, y / distance)
      })
    }

    window.addEventListener("pointermove", follow, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", follow)
    }
  }, [gazeX, gazeY])

  return (
    <svg
      ref={svg}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("logo-awake", className)}
    >
      <rect width="64" height="64" rx="15" fill="hsl(var(--brand))" />
      <g fill="#fff">
        <circle
          cx="17.5"
          cy="14"
          r="4.5"
          className={mood === "thinking" ? "bit-antenna" : undefined}
        />
        <path d="M14 21.5h7v5h17a14 14 0 0 1 0 28H20a6 6 0 0 1-6-6z" />
      </g>
      {mood === "happy" ? (
        <g
          fill="none"
          stroke="hsl(var(--brand))"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M23.5 43q4-7 8 0M36 43q4-7 8 0" />
        </g>
      ) : (
        <g ref={eyes} fill="hsl(var(--brand))" className="bit-eyes">
          {[25, 37].map((x) => (
            <rect
              key={x}
              className="logo-eye"
              x={x}
              y="34.5"
              width="5.5"
              height="12"
              rx="2.75"
            />
          ))}
        </g>
      )}
    </svg>
  )
}
