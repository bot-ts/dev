import type {
  Caches,
  MetricsRange,
  ModuleOperationResponse,
  SaasJob,
  SaasStatus,
} from "../lib/types"
import * as data from "./data"

const port = Number(process.env.MOCK_PORT ?? 3171)
const token = process.env.MOCK_TOKEN ?? "mock-token"
const saasEnabled = process.env.MOCK_SAAS !== "0"
const sessions = new Map<string, string>()
const jobs = new Map<string, { start: number; paid: boolean }>()
let linked = false

const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(body, { status, headers })

const fail = (status: number, error: string) => json({ error }, status)

const ok = () => json({ ok: true })

function sessionOf(request: Request) {
  const id = request.headers.get("cookie")?.match(/botts_session=([\w-]+)/)?.[1]
  const csrf = id ? sessions.get(id) : undefined
  return id && csrf ? { id, csrf } : null
}

function jobState(id: string): SaasJob | null {
  const job = jobs.get(id)
  if (!job) return null
  const elapsed = Date.now() - job.start - (job.paid ? 6000 : 0)
  if (elapsed < 0) return { status: "awaiting_payment" }
  if (elapsed < 2500) return { status: "queued" }
  if (elapsed < 7000) return { status: "running" }
  return { status: "done", result: data.jobResult }
}

function logStream() {
  let timer: ReturnType<typeof setInterval>
  const encoder = new TextEncoder()
  return new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(": connected\n\n"))
        timer = setInterval(() => {
          const line = data.logLine()
          data.logs.push(line)
          if (data.logs.length > 1000) data.logs.shift()
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(line)}\n\n`),
          )
        }, 2000)
      },
      cancel() {
        clearInterval(timer)
      },
    }),
    {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    },
  )
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const method = request.method
  const [, ...path] = url.pathname.split("/").filter(Boolean)
  const route = `${method} /${path.join("/")}`
  const body =
    method === "GET" ? {} : await request.json().catch(() => ({}) as never)

  if (route === "POST /auth/login") {
    if (body.token !== token) return fail(401, "Invalid token")
    const id = crypto.randomUUID()
    const csrf = crypto.randomUUID()
    sessions.set(id, csrf)
    return json({ csrf }, 200, {
      "Set-Cookie": `botts_session=${id}; HttpOnly; SameSite=Strict; Path=/`,
    })
  }

  const session = sessionOf(request)

  if (route === "GET /auth/me")
    return json({ authenticated: !!session, csrf: session?.csrf ?? null })

  if (!session) return fail(401, "Not authenticated")

  // top level navigations of the OAuth flow, faked without the SaaS
  if (route === "GET /saas/connect" && saasEnabled) {
    linked = true
    return new Response(null, {
      status: 302,
      headers: { Location: `${process.env.MOCK_APP_URL ?? ""}/ai/` },
    })
  }

  if (method !== "GET" && request.headers.get("x-botts-csrf") !== session.csrf)
    return fail(403, "Invalid CSRF token")

  const [root, second, third] = path.map(decodeURIComponent)

  switch (route) {
    case "POST /auth/logout":
      sessions.delete(session.id)
      return ok()
    case "GET /overview":
      return json(data.overview)
    case "GET /metrics":
      return json(
        data.metrics((url.searchParams.get("range") ?? "1h") as MetricsRange),
      )
    case "GET /stats":
      return json(data.stats)
    case "GET /logs":
      return json(
        data.logs.filter(
          (line) => line.t > Number(url.searchParams.get("since") ?? 0),
        ),
      )
    case "GET /logs/stream":
      return logStream()
    case "GET /caches":
      return json({
        discord: {
          users: 18_342,
          guilds: data.guilds.length,
          channels: 312,
          members: 9120,
          roles: 204,
          emojis: 87,
        },
        orm: { users: 24, botts_feature_flags: 8 },
      } satisfies Caches)
    case "GET /elements":
      return json(data.elements)
    case "POST /elements/reload":
      return ok()
    case "GET /guilds":
      return json(data.guilds)
    case "PATCH /bot": {
      const { bot } = data.overview
      if (body.username) bot.tag = `${body.username}#4242`
      if (body.avatar) bot.avatarURL = body.avatar
      if (body.status) bot.status = body.status
      if (body.activity !== undefined) bot.activity = body.activity
      return ok()
    }
    case "GET /modules":
      return json(data.modules)
    case "POST /modules/install": {
      const name = String(body.packageName).split("/").pop() ?? body.packageName
      data.modules.push({
        name,
        packageName: body.packageName,
        version: "1.0.0",
        description: "Freshly installed module",
      })
      return json({
        ok: true,
        restartRequired: true,
        name,
        version: "1.0.0",
      } satisfies ModuleOperationResponse)
    }
    case "GET /db/tables":
      return json(
        data.tables.map(({ rows, ...table }) => ({
          ...table,
          count: rows.length,
        })),
      )
    case "GET /saas/status":
      if (!saasEnabled) return fail(404, "Not found")
      return json(
        (linked
          ? {
              linked,
              account: { name: "ghost-dev" },
              botId: "bot_123",
              quota: {
                plan: "pro",
                creations: { used: 2, included: 10 },
                modifications: { used: 7, included: 10 },
              },
            }
          : { linked }) satisfies SaasStatus,
      )
    case "POST /saas/modify": {
      const jobId = crypto.randomUUID()
      const paid = /pay/i.test(body.prompt ?? "")
      jobs.set(jobId, { start: Date.now(), paid })
      return paid
        ? json(
            { jobId, checkoutUrl: "https://checkout.stripe.com/mock-session" },
            402,
          )
        : json({ jobId }, 202)
    }
  }

  if (root === "elements") {
    if (second === "cron" && method === "POST") return ok()
    const element = data.elements.find(
      (item) => item.type === second && item.name === third,
    )
    if (!element || method !== "PATCH") return fail(404, "Unknown element")
    if (body.enabled !== undefined) element.enabled = body.enabled
    if (body.guildId) {
      if (body.guildEnabled === null)
        delete element.guildOverrides[body.guildId]
      else element.guildOverrides[body.guildId] = body.guildEnabled
    }
    return json(element)
  }

  if (root === "guilds" && third === "leave") {
    const index = data.guilds.findIndex((guild) => guild.id === second)
    if (index < 0) return fail(404, "Unknown guild")
    data.guilds.splice(index, 1)
    return ok()
  }

  if (root === "modules" && method === "DELETE") {
    const index = data.modules.findIndex((item) => item.name === second)
    if (index < 0) return fail(404, "Unknown module")
    data.modules.splice(index, 1)
    return json({
      ok: true,
      restartRequired: true,
      name: second,
    } satisfies ModuleOperationResponse)
  }

  if (root === "db" && second === "tables") {
    const table = data.tables.find((item) => item.name === third)
    if (!table) return fail(404, "Unknown table")

    if (method === "GET") {
      const page = Number(url.searchParams.get("page") ?? 1)
      const pageSize = Number(url.searchParams.get("pageSize") ?? 20)
      const [column, direction] = (url.searchParams.get("orderBy") ?? "").split(
        ":",
      )
      const rows = [...table.rows]
      if (column)
        rows.sort(
          (a, b) =>
            String(a[column]).localeCompare(String(b[column]), undefined, {
              numeric: true,
            }) * (direction === "desc" ? -1 : 1),
        )
      return json({
        rows: rows.slice((page - 1) * pageSize, page * pageSize),
        total: rows.length,
        page,
        pageSize,
      })
    }

    const index = table.rows.findIndex((row) =>
      Object.entries(body.where ?? {}).every(([k, v]) => row[k] === v),
    )
    if (index < 0) return fail(404, "Row not found")
    if (method === "PATCH") Object.assign(table.rows[index], body.values)
    else table.rows.splice(index, 1)
    return ok()
  }

  if (root === "saas" && second === "jobs") {
    const state = jobState(third)
    if (!state) return fail(404, "Unknown job")
    if (method === "POST")
      return json({
        written: data.jobResult.files.map((file) => file.path),
        deleted: data.jobResult.deleted,
      })
    return json(state)
  }

  return fail(404, "Not found")
}

export const server = Bun.serve({
  port,
  hostname: "127.0.0.1",
  idleTimeout: 0,
  async fetch(request) {
    const origin = request.headers.get("origin")
    const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
    const cors: Record<string, string> =
      origin && local.test(origin)
        ? {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Headers": "Content-Type, X-Botts-CSRF",
            "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE",
            Vary: "Origin",
          }
        : {}

    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: cors })

    const response = await handle(request)
    for (const [key, value] of Object.entries(cors))
      response.headers.set(key, value)
    return response
  },
})

console.log(`Mock API on http://localhost:${server.port} (token: ${token})`)
