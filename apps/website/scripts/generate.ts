/**
 * Generate a bot with the real model in a directory, without touching the
 * database. Needs AI_GATEWAY_API_KEY or VERCEL_OIDC_TOKEN.
 * Usage: bun scripts/generate.ts "a bot which..." ./my-bot
 */
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { createGatewayClient } from "@/lib/ai/gateway"
import { generateBot } from "@/lib/generation/pipeline"

const [prompt, directory] = process.argv.slice(2)

if (!prompt || !directory) {
  console.error("A prompt and a directory are required")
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

for (const file of bot.files) {
  const target = path.join(directory, file.path)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, file.content)
}
