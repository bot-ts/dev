import path from "node:path"
import type { NextConfig } from "next"

const monorepoRoot = path.join(process.cwd(), "../..")

// The documentation lives outside of the app and is read with fs
const docsFiles = [
  "../docs/*.md",
  "../docs/!(node_modules)/**/*.md",
  "../docs/.gitbook/assets/**/*",
]

const nextConfig: NextConfig = {
  outputFileTracingRoot: monorepoRoot,
  turbopack: { root: monorepoRoot },
  outputFileTracingIncludes: {
    "/docs/[[...slug]]": docsFiles,
    "/docs-assets/[...file]": docsFiles,
    "/docs-search.json": docsFiles,
    "/sitemap.xml": docsFiles,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "media.githubusercontent.com" },
      { protocol: "https", hostname: "cdn.discordapp.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
}

export default nextConfig
