export interface MetricPoint {
  t: number
  cpu: number
  rss: number
  ping: number
  commands: number
  events: number
}

export type MetricsRange = "1h" | "24h" | "7d"

export const SAMPLE_INTERVAL = 30_000

const FINE_SIZE = 120
const COARSE_STEP = 5 * 60_000
const COARSE_SIZE = (7 * 24 * 60) / 5

function merge(points: MetricPoint[], step: number): MetricPoint[] {
  const groups = new Map<number, MetricPoint[]>()

  for (const point of points) {
    const t = Math.floor(point.t / step) * step
    const group = groups.get(t)
    if (group) group.push(point)
    else groups.set(t, [point])
  }

  return [...groups].map(([t, group]) => {
    const sum = (key: keyof MetricPoint) =>
      group.reduce((total, point) => total + point[key], 0)

    return {
      t,
      cpu: sum("cpu") / group.length,
      rss: Math.round(sum("rss") / group.length),
      ping: Math.round(sum("ping") / group.length),
      commands: sum("commands"),
      events: sum("events"),
    }
  })
}

export class MetricsStore {
  private fine: MetricPoint[] = []
  private coarse: MetricPoint[] = []
  private bucket: MetricPoint[] = []

  push(point: MetricPoint) {
    this.fine.push(point)
    if (this.fine.length > FINE_SIZE) this.fine.shift()

    const slot = (t: number) => Math.floor(t / COARSE_STEP)

    if (this.bucket.length && slot(this.bucket[0].t) !== slot(point.t)) {
      this.coarse.push(...merge(this.bucket, COARSE_STEP))
      if (this.coarse.length > COARSE_SIZE) this.coarse.shift()
      this.bucket = []
    }

    this.bucket.push(point)
  }

  range(range: MetricsRange, now = Date.now()): MetricPoint[] {
    if (range === "1h")
      return this.fine.filter((point) => point.t > now - 3_600_000)

    const points = [...this.coarse, ...merge(this.bucket, COARSE_STEP)]
    const day = 24 * 3_600_000

    if (range === "24h") return points.filter((point) => point.t > now - day)

    return merge(
      points.filter((point) => point.t > now - 7 * day),
      30 * 60_000,
    )
  }
}

export function createCpuMeter() {
  let previous = process.cpuUsage()
  let time = performance.now()

  return () => {
    const usage = process.cpuUsage(previous)
    const elapsed = performance.now() - time

    previous = process.cpuUsage()
    time = performance.now()

    if (elapsed <= 0) return 0

    return Math.round(((usage.user + usage.system) / 10 / elapsed) * 10) / 10
  }
}
