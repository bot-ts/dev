import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { siteDescription } from "@/lib/site"

export const alt = "bot.ts - TypeScript framework for Discord bots"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage() {
  const icon = await readFile(path.join(process.cwd(), "public/icon.png"))

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "#020817",
        color: "#f8fafc",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <img
          src={`data:image/png;base64,${icon.toString("base64")}`}
          alt=""
          width={160}
          height={160}
        />
        <div style={{ fontSize: 120 }}>bot.ts</div>
      </div>
      <div style={{ fontSize: 40, marginTop: 20 }}>{siteDescription}</div>
    </div>,
    size,
  )
}
