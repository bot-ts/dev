/*global process*/
import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import type http from "node:http"

process.env.BOT_MODE = "test"

const { createDashboardServer } = await import("../src/dashboard/server.js")

const TOKEN = "correct-token"

let server: http.Server
let base: string

beforeAll(async () => {
  server = createDashboardServer({
    token: TOKEN,
    routes: [
      { method: "POST", path: "/api/action", handler: () => ({ ok: true }) },
      { method: "GET", path: "/api/secret", handler: () => ({ secret: 1 }) },
    ],
  })

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))

  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
})

const login = (token: string) =>
  fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  })

async function session() {
  const response = await login(TOKEN)
  const cookie = response.headers.get("set-cookie") ?? ""
  const { csrf } = (await response.json()) as { csrf: string }

  return { cookie: cookie.split(";")[0], csrf, header: cookie }
}

describe("dashboard authentication", () => {
  test("rejects a wrong token", async () => {
    const response = await login("wrong")

    expect(response.status).toBe(401)
    expect(response.headers.get("set-cookie")).toBeNull()
  })

  test("protects the routes", async () => {
    expect((await fetch(`${base}/api/secret`)).status).toBe(401)

    const me = await (await fetch(`${base}/api/auth/me`)).json()

    expect(me).toEqual({ authenticated: false, csrf: null })
  })

  test("opens a session with a strict cookie", async () => {
    const { cookie, header } = await session()

    expect(header).toContain("HttpOnly")
    expect(header).toContain("SameSite=Strict")

    const response = await fetch(`${base}/api/secret`, { headers: { cookie } })

    expect(response.status).toBe(200)
  })

  test("requires the CSRF header on mutations", async () => {
    const { cookie, csrf } = await session()

    const send = (headers: Record<string, string>) =>
      fetch(`${base}/api/action`, {
        method: "POST",
        headers: { cookie, ...headers },
      })

    expect((await send({})).status).toBe(403)
    expect((await send({ "X-Botts-CSRF": "nope" })).status).toBe(403)
    expect((await send({ "X-Botts-CSRF": csrf })).status).toBe(200)
    expect(
      (
        await send({
          "X-Botts-CSRF": csrf,
          Origin: "https://evil.example.com",
        })
      ).status,
    ).toBe(403)
  })

  test("closes the session on logout", async () => {
    const { cookie, csrf } = await session()

    await fetch(`${base}/api/auth/logout`, {
      method: "POST",
      headers: { cookie, "X-Botts-CSRF": csrf },
    })

    const response = await fetch(`${base}/api/secret`, { headers: { cookie } })

    expect(response.status).toBe(401)
  })

  test("limits the failed logins", async () => {
    for (let i = 0; i < 5; i++) await login("wrong")

    expect((await login("wrong")).status).toBe(429)
    expect((await login(TOKEN)).status).toBe(429)
  })
})
