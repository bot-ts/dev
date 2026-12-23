import { config } from "dotenv"
import { defineConfig } from "prisma/config"

config({ path: [".env.local", ".env"], quiet: true })

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations need the direct (non pooled) connection; empty is enough for `prisma generate`
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
})
