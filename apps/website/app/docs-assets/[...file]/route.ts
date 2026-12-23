import fs from "node:fs"
import path from "node:path"
import { docsDir } from "@/lib/docs/summary"

const assetsDir = path.join(docsDir, ".gitbook/assets")

const types: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
}

const lfsPrefix = "version https://git-lfs"

const listAssets = () =>
  fs.existsSync(assetsDir)
    ? fs.readdirSync(assetsDir).filter((file) => {
        if (!(path.extname(file).toLowerCase() in types)) return false
        // Skip git LFS pointers, they are not images
        const content = fs.readFileSync(path.join(assetsDir, file))
        return !content
          .subarray(0, lfsPrefix.length)
          .equals(Buffer.from(lfsPrefix))
      })
    : []

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return listAssets().map((file) => ({ file: [file] }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string[] }> },
) {
  const name = decodeURIComponent((await params).file.join("/"))

  // Only files listed in the assets directory can be read
  if (!listAssets().includes(name)) {
    return new Response("Not found", { status: 404 })
  }

  return new Response(fs.readFileSync(path.join(assetsDir, name)), {
    headers: {
      "Content-Type": types[path.extname(name).toLowerCase()],
      "Cache-Control": "public, max-age=86400",
    },
  })
}
