"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

export interface DailyValue {
  day: string
  value: number
}

const formats = {
  count: new Intl.NumberFormat("fr"),
  euros: new Intl.NumberFormat("fr", { style: "currency", currency: "EUR" }),
}

/** A clean number above the highest value, which half is also clean */
function ceiling(value: number, unit: number) {
  const max = Math.max(value / unit, 1)
  const power = 10 ** Math.floor(Math.log10(max))
  const step = [2, 4, 6, 8, 10].find((step) => step * power >= max) ?? 10
  return step * power * unit
}

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("fr", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(day))

export function DailyChart({
  title,
  days,
  format = "count",
}: {
  title: string
  days: DailyValue[]
  format?: keyof typeof formats
}) {
  const [active, setActive] = useState<number>()
  const unit = format === "euros" ? 100 : 1
  const show = (value: number) => formats[format].format(value / unit)
  const total = days.reduce((sum, { value }) => sum + value, 0)
  const top = ceiling(Math.max(...days.map(({ value }) => value)), unit)
  const selected = active === undefined ? undefined : days[active]
  const move = (by: number) =>
    setActive((index) =>
      index === undefined
        ? 0
        : Math.min(Math.max(index + by, 0), days.length - 1),
    )

  return (
    <figure className="min-w-0 rounded-2xl border bg-card p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{title}</span>
        <span className="text-sm tabular-nums text-muted-foreground">
          {selected
            ? `${dayLabel(selected.day)} : ${show(selected.value)}`
            : `Total : ${show(total)}`}
        </span>
      </figcaption>

      <div className="mt-4 flex gap-2 text-xs tabular-nums text-muted-foreground">
        <div
          aria-hidden
          className="flex h-36 flex-col justify-between text-right leading-none"
        >
          <span>{show(top)}</span>
          <span>{show(top / 2)}</span>
          <span>{show(0)}</span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={title}
          aria-valuemin={1}
          aria-valuemax={days.length}
          aria-valuenow={(active ?? 0) + 1}
          aria-valuetext={
            selected
              ? `${dayLabel(selected.day)} : ${show(selected.value)}`
              : `Total : ${show(total)}`
          }
          className="relative min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") move(1)
            else if (event.key === "ArrowLeft") move(-1)
            else return
            event.preventDefault()
          }}
          onBlur={() => setActive(undefined)}
          onPointerLeave={() => setActive(undefined)}
        >
          <div className="relative h-36">
            {[0, 50, 100].map((position) => (
              <div
                key={position}
                className="absolute inset-x-0 border-t"
                style={{ top: `${position}%` }}
              />
            ))}
            <div className="absolute inset-0 flex">
              {days.map(({ day, value }, index) => (
                <div
                  key={day}
                  className={cn(
                    "flex h-full flex-1 items-end justify-center px-px",
                    index === active && "bg-accent",
                  )}
                  onPointerEnter={() => setActive(index)}
                  onPointerDown={() => setActive(index)}
                >
                  {value > 0 && (
                    <div
                      className="w-full max-w-6 rounded-t bg-primary"
                      style={{ height: `max(2px, ${(value / top) * 100}%)` }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden className="mt-2 flex justify-between">
            <span>1</span>
            <span>{Math.ceil(days.length / 2)}</span>
            <span>{days.length}</span>
          </div>
        </div>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
          Voir les chiffres
        </summary>
        <table className="mt-2 w-full tabular-nums">
          <tbody>
            {days
              .filter(({ value }) => value > 0)
              .map(({ day, value }) => (
                <tr key={day} className="border-t">
                  <th scope="row" className="py-1.5 text-left font-normal">
                    {dayLabel(day)}
                  </th>
                  <td className="py-1.5 text-right">{show(value)}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {total === 0 && (
          <p className="mt-2 text-muted-foreground">Rien ce mois-ci.</p>
        )}
      </details>
    </figure>
  )
}
