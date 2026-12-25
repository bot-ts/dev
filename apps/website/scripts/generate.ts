/**
 * Generate a bot with the real model and print what was written, without
 * touching the database. Needs AI_GATEWAY_API_KEY or VERCEL_OIDC_TOKEN.
 * Usage: bun scripts/generate.ts "a bot which..."
 */
import { createGatewayClient } from "@/lib/ai/gateway"
import { generateBot } from "@/lib/generation/pipeline"

const prompt = process.argv[2]

if (!prompt) {
  console.error("A prompt is required")
  process.exit(1)
}

const startedAt = Date.now()
const total = { calls: 0, input: 0, output: 0 }

const bot = await generateBot(
  {
    prompt,
    options: { runtime: "node", packageManager: "npm", database: "auto" },
  },
  {
    ai: createGatewayClient(),
    onUsage: (usage) => {
      total.calls++
      total.input += usage.inputTokens + usage.cacheReadTokens
      total.output += usage.outputTokens
    },
    onProgress: (progress) => console.log(JSON.stringify(progress)),
  },
)

console.log(`\n${bot.name}: ${bot.summary}`)
console.log(`warnings: ${JSON.stringify(bot.warnings)}`)
console.log(
  `${Math.round((Date.now() - startedAt) / 1000)} s, ${JSON.stringify(total)}`,
)

for (const { path, content } of bot.files) {
  if (!/^src\/(?!core\/).*(?<!\.native)\.ts$/.test(path)) continue
  if (/^src\/(index|index\.test|types)\.ts$/.test(path)) continue
  console.log(`\n=== ${path}\n${content}`)
}
