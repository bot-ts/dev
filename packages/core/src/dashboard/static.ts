import fs from "node:fs"
import type http from "node:http"
import path from "node:path"

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}

const MISSING_UI = `<!doctype html>
<meta charset="utf-8">
<title>bot.ts dashboard</title>
<h1>The dashboard interface is not installed</h1>
<p>Add the <code>@ghom/bot.ts-dashboard</code> package to your bot, then restart it.</p>`

export const mimeType = (filepath: string) =>
  MIME_TYPES[path.extname(filepath).toLowerCase()] ?? "application/octet-stream"

function isFile(filepath: string) {
  return fs.existsSync(filepath) && fs.statSync(filepath).isFile()
}

/**
 * Find the file of an exported static site matching an url path, or null if
 * the path is outside the root or unknown
 */
export function resolveStaticFile(
  root: string,
  urlPath: string,
): string | null {
  let decoded: string

  try {
    decoded = decodeURIComponent(urlPath)
  } catch {
    return null
  }

  if (decoded.includes("\0") || decoded.includes("\\")) return null

  const base = path.resolve(root)

  if (decoded.split("/").includes("..")) return null

  const target = path.join(base, decoded)

  for (const candidate of [target, path.join(target, "index.html")]) {
    if (!isFile(candidate)) continue

    const real = fs.realpathSync(candidate)

    if (real.startsWith(fs.realpathSync(base) + path.sep)) return real
  }

  return null
}

export function serveStatic(
  root: string | null,
  urlPath: string,
  res: http.ServerResponse,
) {
  if (!root) {
    res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] })
    res.end(MISSING_UI)
    return
  }

  let filepath = resolveStaticFile(root, urlPath)
  let status = 200

  if (!filepath) {
    filepath = resolveStaticFile(root, "/404.html")
    status = 404
  }

  if (!filepath) {
    res.writeHead(404, { "Content-Type": MIME_TYPES[".txt"] })
    res.end("Not found")
    return
  }

  res.writeHead(status, {
    "Content-Type": mimeType(filepath),
    "Cache-Control": urlPath.startsWith("/_next/static/")
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  })

  fs.createReadStream(filepath)
    .on("error", () => res.destroy())
    .pipe(res)
}
