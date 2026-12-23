import http from "node:http"
import {
  CSRF_HEADER,
  RateLimiter,
  readCookie,
  SESSION_COOKIE,
  SessionStore,
  safeEqual,
  sessionCookie,
} from "./auth.js"
import {
  type Context,
  HttpError,
  Reply,
  type Route,
  readBody,
  toJSON,
} from "./http.js"
import { serveStatic } from "./static.js"

export interface DashboardServerOptions {
  token: string
  routes?: Route[]
  /** directory of the exported user interface */
  staticRoot?: string | null
  /** accept any Host header */
  allowRemote?: boolean
  host?: string
  onError?: (error: unknown) => void
}

const LOOPBACK_HOSTS = ["127.0.0.1", "localhost", "[::1]", "::1"]

export const isLoopback = (host: string) => LOOPBACK_HOSTS.includes(host)

export function createDashboardServer(
  options: DashboardServerOptions,
): http.Server {
  const sessions = new SessionStore()
  const limiter = new RateLimiter()

  const routes: Route[] = [
    {
      method: "POST",
      path: "/api/auth/login",
      public: true,
      async handler({ req, body }) {
        const address = req.socket.remoteAddress ?? "unknown"

        if (limiter.isLimited(address))
          throw new HttpError(429, "Too many attempts, retry in a minute")

        const { token } = await body<{ token?: unknown }>()

        if (typeof token !== "string" || !safeEqual(token, options.token)) {
          limiter.fail(address)
          throw new HttpError(401, "Invalid token")
        }

        limiter.reset(address)

        const session = sessions.create()

        return new Reply(
          200,
          { csrf: session.csrf },
          { "Set-Cookie": sessionCookie(session.id) },
        )
      },
    },
    {
      method: "POST",
      path: "/api/auth/logout",
      handler({ session }) {
        if (session) sessions.delete(session.id)

        return new Reply(
          200,
          { ok: true },
          { "Set-Cookie": sessionCookie("", 0) },
        )
      },
    },
    {
      method: "GET",
      path: "/api/auth/me",
      public: true,
      handler: ({ session }) => ({
        authenticated: !!session,
        csrf: session?.csrf ?? null,
      }),
    },
    ...(options.routes ?? []),
  ]

  const compiled = routes.map((route) => ({
    route,
    segments: route.path.split("/"),
  }))

  function match(method: string, pathname: string) {
    const parts = pathname.split("/")

    for (const { route, segments } of compiled) {
      if (route.method !== method || segments.length !== parts.length) continue

      const params: Record<string, string> = {}

      const matches = segments.every((segment, index) => {
        if (!segment.startsWith(":")) return segment === parts[index]
        try {
          params[segment.slice(1)] = decodeURIComponent(parts[index])
        } catch {
          return false
        }
        return !!parts[index]
      })

      if (matches) return { route, params }
    }
  }

  /**
   * Protection against DNS rebinding and cross origin requests
   */
  function checkOrigin(req: http.IncomingMessage) {
    const host = req.headers.host ?? ""

    if (!options.allowRemote) {
      const hostname = host.replace(/:\d+$/, "")

      if (!isLoopback(hostname) && hostname !== options.host)
        throw new HttpError(403, "Forbidden host")
    }

    const { origin } = req.headers

    if (req.method !== "GET" && origin) {
      let originHost: string | null = null

      try {
        originHost = new URL(origin).host
      } catch {}

      if (originHost !== host) throw new HttpError(403, "Forbidden origin")
    }
  }

  function send(res: http.ServerResponse, reply: Reply) {
    res.writeHead(reply.status, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...reply.headers,
    })
    res.end(reply.body === undefined ? undefined : toJSON(reply.body))
  }

  async function handle(req: http.IncomingMessage, res: http.ServerResponse) {
    res.setHeader("X-Content-Type-Options", "nosniff")
    res.setHeader("X-Frame-Options", "DENY")
    res.setHeader("Referrer-Policy", "no-referrer")

    checkOrigin(req)

    const [pathname, search = ""] = (req.url ?? "/").split(/\?(.*)/s)

    if (pathname !== "/api" && !pathname.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD")
        throw new HttpError(405, "Method not allowed")

      return serveStatic(options.staticRoot ?? null, pathname, res)
    }

    const found = match(req.method ?? "GET", pathname)
    const session = sessions.get(readCookie(req, SESSION_COOKIE))

    if (!found?.route.public) {
      if (!session) throw new HttpError(401, "Unauthorized")

      if (req.method !== "GET") {
        const csrf = req.headers[CSRF_HEADER]

        if (typeof csrf !== "string" || !safeEqual(csrf, session.csrf))
          throw new HttpError(403, "Invalid CSRF token")
      }
    }

    if (!found) throw new HttpError(404, "Not found")

    const context: Context = {
      req,
      res,
      params: found.params,
      query: new URLSearchParams(search),
      session,
      async body<T extends object>(maxSize = 1024 * 1024) {
        // forces a preflight on cross origin requests
        if (!req.headers["content-type"]?.startsWith("application/json"))
          throw new HttpError(415, "Expected a JSON body")

        let parsed: unknown

        try {
          parsed = JSON.parse(await readBody(req, maxSize))
        } catch (error) {
          if (error instanceof HttpError) throw error
          throw new HttpError(400, "Invalid JSON body")
        }

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
          throw new HttpError(400, "Expected a JSON object")

        return parsed as T
      },
    }

    const result = await found.route.handler(context)

    if (result instanceof Reply) send(res, result)
    else if (result !== undefined) send(res, new Reply(200, result))
  }

  return http.createServer((req, res) => {
    handle(req, res).catch((error: unknown) => {
      if (!(error instanceof HttpError)) options.onError?.(error)

      if (res.headersSent) return res.destroy()

      send(
        res,
        error instanceof HttpError
          ? new Reply(error.status, { error: error.message })
          : new Reply(500, {
              error:
                error instanceof Error
                  ? error.message
                  : "Internal server error",
            }),
      )
    })
  })
}
