import crypto from "node:crypto"
import type http from "node:http"

export const SESSION_COOKIE = "botts_session"
export const CSRF_HEADER = "x-botts-csrf"

const SESSION_DURATION = 12 * 60 * 60 * 1000
const MAX_SESSIONS = 100

export const randomToken = (size = 32) =>
  crypto.randomBytes(size).toString("base64url")

export function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) =>
    crypto.createHash("sha256").update(value).digest()

  return crypto.timingSafeEqual(digest(a), digest(b))
}

export class SessionStore {
  private sessions = new Map<string, { csrf: string; expiresAt: number }>()

  create() {
    if (this.sessions.size >= MAX_SESSIONS)
      this.sessions.delete(this.sessions.keys().next().value as string)

    const id = randomToken()
    const csrf = randomToken()

    this.sessions.set(id, { csrf, expiresAt: Date.now() + SESSION_DURATION })

    return { id, csrf }
  }

  get(id: string | undefined) {
    if (!id) return null

    const session = this.sessions.get(id)

    if (!session) return null

    if (session.expiresAt < Date.now()) {
      this.sessions.delete(id)
      return null
    }

    return { id, csrf: session.csrf }
  }

  delete(id: string) {
    this.sessions.delete(id)
  }
}

/**
 * Limit the failed attempts per key over a sliding window
 */
export class RateLimiter {
  private failures = new Map<string, number[]>()

  constructor(
    private readonly max = 5,
    private readonly window = 60_000,
  ) {}

  private recent(key: string) {
    const limit = Date.now() - this.window
    const recent = (this.failures.get(key) ?? []).filter((t) => t > limit)

    if (recent.length) this.failures.set(key, recent)
    else this.failures.delete(key)

    return recent
  }

  isLimited(key: string): boolean {
    return this.recent(key).length >= this.max
  }

  fail(key: string) {
    this.failures.set(key, [...this.recent(key), Date.now()])
  }

  reset(key: string) {
    this.failures.delete(key)
  }
}

export function readCookie(
  req: http.IncomingMessage,
  name: string,
): string | undefined {
  for (const cookie of (req.headers.cookie ?? "").split(";")) {
    const [key, ...value] = cookie.trim().split("=")
    if (key === name) return value.join("=")
  }
}

export function sessionCookie(value: string, maxAge = SESSION_DURATION / 1000) {
  return `${SESSION_COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`
}
