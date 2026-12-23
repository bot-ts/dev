import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { createSaasRoutes } from "../src/dashboard/saas"
import { createDashboardServer } from "../src/dashboard/server"

const root = fs.mkdtempSync(path.join(os.tmpdir(), "botts-saas-"))
const calls: string[] = []
let valid = "access-2"
let revoked = false
let saas: http.Server
let dashboard: http.Server
let api: string
let cookie: string

const listen = async (server: http.Server) => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  const address = server.address() as { port: number }
  return `http://127.0.0.1:${address.port}`
}

beforeAll(async () => {
  saas = http.createServer((req, res) => {
    calls.push(`${req.method} ${req.url}`)
    const reply = (status: number, body: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json" })
      res.end(JSON.stringify(body))
    }

    if (req.url === "/app/api/oauth/token") {
      return revoked
        ? reply(400, { error: "invalid_grant" })
        : reply(200, { access_token: valid, expires_in: 3600 })
    }

    if (revoked || req.headers.authorization !== `Bearer ${valid}`)
      return reply(401, { error: "Invalid or expired token" })

    reply(200, {
      botId: "bot",
      account: { name: "Ada" },
      quota: { plan: "pro" },
    })
  })

  const url = await listen(saas)

  fs.mkdirSync(path.join(root, ".botts"))
  fs.writeFileSync(
    path.join(root, ".botts", "saas.json"),
    JSON.stringify({
      accessToken: "access-1",
      refreshToken: "refresh",
      expiresAt: Date.now() + 3_600_000,
      botId: "bot",
      url,
    }),
  )

  dashboard = createDashboardServer({
    token: "secret",
    allowRemote: true,
    routes: createSaasRoutes({ url, root, origin: () => api }),
  })
  api = await listen(dashboard)

  const login = await fetch(`${api}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "secret" }),
  })

  cookie = login.headers.get("set-cookie")?.split(";")[0] ?? ""
})

afterAll(() => {
  saas.close()
  dashboard.close()
  fs.rmSync(root, { recursive: true, force: true })
})

const status = async () =>
  (await fetch(`${api}/api/saas/status`, { headers: { cookie } })).json()

/** fetch() does not let the Host header be chosen */
const connect = (host: string) =>
  new Promise<number>((resolve) => {
    http.get(
      `${api}/api/saas/connect`,
      { headers: { cookie, host } },
      (response) => {
        response.resume()
        resolve(response.statusCode ?? 0)
      },
    )
  })

describe("saas routes", () => {
  test("reads the status from the SaaS, refreshing once, and caches it", async () => {
    const expected = {
      linked: true,
      botId: "bot",
      account: { name: "Ada" },
      quota: { plan: "pro" },
    }

    expect(await status()).toEqual(expected)
    expect(await status()).toEqual(expected)
    expect(calls).toEqual([
      "GET /app/api/bots/bot/status",
      "POST /app/api/oauth/token",
      "GET /app/api/bots/bot/status",
    ])
  })

  test("refuses to link from a remote dashboard", async () => {
    expect(await connect("192.168.1.20:3170")).toBe(400)
    expect(await connect("localhost:3170")).toBe(302)
  })

  test("reports a revoked link as not linked", async () => {
    revoked = true
    valid = "access-3"

    const later = Date.now() + 31_000
    const now = Date.now

    Date.now = () => later

    try {
      expect(await status()).toEqual({ linked: false })
    } finally {
      Date.now = now
    }
  })
})
