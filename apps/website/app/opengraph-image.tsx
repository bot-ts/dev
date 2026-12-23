import { ImageResponse } from "next/og"
import { siteDescription } from "@/lib/site"

export const alt = "bot.ts - TypeScript framework for Discord bots"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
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
      <div style={{ fontSize: 120, color: "#3b82f6" }}>bot.ts</div>
      <div style={{ fontSize: 40, marginTop: 20 }}>{siteDescription}</div>
    </div>,
    size,
  )
}
