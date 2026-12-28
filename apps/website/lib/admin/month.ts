export const TIME_ZONE = "Europe/Paris"

const HOUR = 3_600_000

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})
const hourFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  hourCycle: "h23",
})

/** YYYY-MM-DD in Paris */
export const dayOf = (date: Date) => dayFormat.format(date)

export const monthOf = (date: Date) => dayOf(date).slice(0, 7)

/** The first instant of a day in Paris, one or two hours ahead of UTC */
function startOfDay(day: string) {
  const midnight = Date.parse(`${day}T00:00:00Z`)
  const winter = new Date(midnight - HOUR)
  return Number(hourFormat.format(winter)) === 0
    ? winter
    : new Date(midnight - 2 * HOUR)
}

export function shiftMonth(month: string, by: number) {
  const [year, index] = month.split("-").map(Number)
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7)
}

export interface Month {
  id: string
  days: string[]
  start: Date
  /** Excluded */
  end: Date
}

/** The month asked in the URL, the current one when it is invalid or to come */
export function parseMonth(value: unknown, now = new Date()): Month {
  const current = monthOf(now)
  const id =
    typeof value === "string" &&
    /^20\d\d-(0[1-9]|1[0-2])$/.test(value) &&
    value <= current
      ? value
      : current
  const [year, index] = id.split("-").map(Number)
  const length = new Date(Date.UTC(year, index, 0)).getUTCDate()

  return {
    id,
    days: Array.from(
      { length },
      (_, day) => `${id}-${String(day + 1).padStart(2, "0")}`,
    ),
    start: startOfDay(`${id}-01`),
    end: startOfDay(`${shiftMonth(id, 1)}-01`),
  }
}

export function countByDay(
  days: string[],
  entries: { day: string; value: number }[],
) {
  const totals = new Map(days.map((day) => [day, 0]))
  for (const { day, value } of entries) {
    const total = totals.get(day)
    if (total !== undefined) totals.set(day, total + value)
  }
  return [...totals].map(([day, value]) => ({ day, value }))
}
