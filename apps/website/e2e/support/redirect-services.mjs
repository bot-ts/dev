// Preloaded in the Next.js server: the calls to Stripe, Brevo, GitHub and Discord go
// to the fake services, any other external host is refused.
import http from "node:http"
import https from "node:https"
import { syncBuiltinESMExports } from "node:module"

const SERVICES = { host: "127.0.0.1", port: 3211 }
const faked = [
  "api.brevo.com",
  "api.stripe.com",
  "api.github.com",
  "github.com",
  "discord.com",
]
const allowed = [
  "localhost",
  "127.0.0.1",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
]

const originalFetch = globalThis.fetch

globalThis.fetch = async (input, init) => {
  const request = new Request(input, init)
  const url = new URL(request.url)

  if (allowed.includes(url.hostname)) return originalFetch(input, init)
  if (!faked.includes(url.hostname)) {
    throw new Error(`External request refused in tests: ${url.hostname}`)
  }

  return originalFetch(
    `http://${SERVICES.host}:${SERVICES.port}/${url.hostname}${url.pathname}${url.search}`,
    {
      method: request.method,
      headers: request.headers,
      body: request.body ? await request.text() : undefined,
    },
  )
}

const originalRequest = https.request

https.request = (options, ...rest) => {
  if (options?.host !== "api.stripe.com") {
    return originalRequest(options, ...rest)
  }

  const request = http.request(
    {
      method: options.method,
      headers: options.headers,
      path: `/api.stripe.com${options.path}`,
      ...SERVICES,
    },
    ...rest,
  )

  // the Stripe client waits for the TLS handshake before sending the body
  request.once("socket", (socket) =>
    socket.once("connect", () => socket.emit("secureConnect")),
  )

  return request
}

syncBuiltinESMExports()
