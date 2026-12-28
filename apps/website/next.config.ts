import path from "node:path"
import type { NextConfig } from "next"

const monorepoRoot = path.join(process.cwd(), "../..")

// The bots are generated from the framework template, read with fs by the CLI
const templateFiles = [
  // listed one by one: a broad glob follows the node_modules links, and ".*"
  // would also match ".."
  "../framework/{src,templates,scripts,lockfiles}/**/*",
  "../framework/{.claude,.cursor,.github}/**/*",
  "../framework/{.dockerignore,.gitattributes,.gitignore,.npmrc,.template.env}",
  "../framework/*.{json,md,mjs,yml,yaml}",
  "../framework/Dockerfile",
  // versions of the workspace packages used by the template
  "../../packages/*/package.json",
  // declarations used to compile the bots, see scripts/bundle-types.ts
  "generated/types.json.gz",
]

// The documentation lives outside of the app and is read with fs
const docsFiles = [
  "../docs/*.md",
  "../docs/!(node_modules)/**/*.md",
  "../docs/.gitbook/assets/**/*",
]

const nextConfig: NextConfig = {
  outputFileTracingRoot: monorepoRoot,
  turbopack: { root: monorepoRoot },
  // loaded by node at runtime, with its templates and formatter
  serverExternalPackages: [
    "@ghom/bot.ts-cli",
    "typescript",
    "@biomejs/js-api",
    "@biomejs/wasm-nodejs",
  ],
  async headers() {
    return [
      {
        // the consent and billing pages must not be framed
        source: "/app/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ]
  },
  outputFileTracingIncludes: {
    "/docs/[[...slug]]": docsFiles,
    "/docs-assets/[...file]": docsFiles,
    "/docs-search.json": docsFiles,
    "/sitemap.xml": docsFiles,
    "/llms.txt": docsFiles,
    "/api/assistant": docsFiles,
    "/api/visit": docsFiles,
    "/app/api/jobs/\\[id\\]/run": templateFiles,
    "/app/api/jobs": templateFiles,
    "/app/api/bots/\\[id\\]/modifications": templateFiles,
  },
  outputFileTracingExcludes: {
    "/app/api/**/*": ["../framework/.env"],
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
