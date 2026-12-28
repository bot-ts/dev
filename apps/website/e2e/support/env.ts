export const APP_PORT = 3210
export const SERVICES_PORT = 3211
export const APP_URL = `http://localhost:${APP_PORT}`
export const SERVICES_URL = `http://127.0.0.1:${SERVICES_PORT}`
export const WEBHOOK_SECRET = "whsec_e2e"
export const ADMIN_ID = "19586013000"
export const JOBS_SECRET = "e2e-jobs-secret"

export function databaseUrl() {
  const url = process.env.DATABASE_URL ?? ""

  // the tests write in the database, a real one must never be reached
  if (
    !URL.canParse(url) ||
    !["localhost", "127.0.0.1"].includes(new URL(url).hostname)
  ) {
    throw new Error("Run the tests with `bun run test:e2e`")
  }

  return url
}

export const appEnv = () => ({
  DATABASE_URL: databaseUrl(),
  DIRECT_URL: databaseUrl(),
  NEXT_PUBLIC_SITE_URL: APP_URL,
  NEXT_TELEMETRY_DISABLED: "1",
  AUTH_SECRET: "e2e-auth-secret",
  AUTH_TRUST_HOST: "true",
  DISCORD_CLIENT_ID: "discord-client",
  DISCORD_CLIENT_SECRET: "discord-secret",
  GITHUB_CLIENT_ID: "github-client",
  GITHUB_CLIENT_SECRET: "github-secret",
  STRIPE_SECRET_KEY: "sk_test_e2e",
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_PRICE_BOT: "price_bot",
  STRIPE_PRICE_MODIFICATION: "price_modification",
  STRIPE_PRICE_PRO: "price_pro",
  AI_FAKE: "1",
  AI_GATEWAY_API_KEY: "",
  JOBS_SECRET,
  ADMIN_ACCOUNTS: `github:${ADMIN_ID}`,
  BREVO_API_KEY: "brevo-e2e",
  EMAIL_FROM: "bot-ts@example.com",
  NODE_OPTIONS: `--import=${new URL("./redirect-services.mjs", import.meta.url).href}`,
})
