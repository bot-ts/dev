import { resolve, sep } from "node:path"

const root = resolve(import.meta.dir, "../out")
const api = process.env.MOCK_URL ?? "http://127.0.0.1:3171"
const port = Number(process.env.PREVIEW_PORT ?? 3170)

const server = Bun.serve({
  port,
  hostname: "127.0.0.1",
  idleTimeout: 0,
  async fetch(request) {
    const url = new URL(request.url)

    if (url.pathname.startsWith("/api/")) {
      const headers = new Headers(request.headers)
      headers.delete("host")
      headers.delete("origin")
      return fetch(`${api}${url.pathname}${url.search}`, {
        method: request.method,
        headers,
        body:
          request.method === "GET" ? undefined : await request.arrayBuffer(),
        redirect: "manual",
        signal: request.signal,
      })
    }

    let path = resolve(root, `.${decodeURIComponent(url.pathname)}`)
    if (path !== root && !path.startsWith(root + sep))
      return new Response("Forbidden", { status: 403 })
    if (path === root || url.pathname.endsWith("/")) path += "/index.html"

    const file = Bun.file(path)
    return (await file.exists())
      ? new Response(file)
      : new Response(Bun.file(`${root}/404.html`), { status: 404 })
  },
})

console.log(`Preview on http://127.0.0.1:${server.port}`)
