const number = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
})
const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
})

export const formatNumber = (value: number) => number.format(value)

export const formatCompact = (value: number) => compact.format(value)

export const formatDate = (value: string | number | null) =>
  value === null ? "Never" : dateTime.format(new Date(value))

export const formatBytes = (bytes: number) =>
  `${(bytes / 1024 / 1024).toFixed(0)} MB`

export function formatDuration(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  if (days) return `${days}d ${hours}h`
  if (hours) return `${hours}h ${minutes % 60}m`
  return `${minutes}m`
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong"
