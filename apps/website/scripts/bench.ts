/**
 * Generate the same varied bots with the real model and count the compile
 * errors, to compare two versions of the prompts. Nothing is stored.
 * Needs AI_GATEWAY_API_KEY or VERCEL_OIDC_TOKEN, and costs about $1.
 * Usage: bun scripts/bench.ts [name...]
 */
import { createGatewayClient } from "@/lib/ai/gateway"
import { generateBot } from "@/lib/generation/pipeline"

const PROMPTS: Record<string, string> = {
  dice: "A bot with a /roll command to roll one or more dice with a chosen number of sides.",
  tickets:
    "Support tickets: an admin posts a panel with a button, each ticket is a private channel for the member and the staff role, closed with a button which saves a transcript, inactive tickets are closed after 48 hours, and /ticket-stats shows the numbers per staff member.",
  levels:
    "Members earn experience when they talk, with a cooldown, roles are given at levels chosen by the admins, and /leaderboard shows ten members per page.",
  polls:
    "Polls with 2 to 5 choices as buttons, one vote per member which can be changed, an end date, and the results posted when the poll ends.",
  reminders:
    "Members create one-time or daily reminders with a slash command, list them and delete them. They must survive a restart.",
  weather:
    "A /weather command showing the current weather of a city with the free open-meteo.com API, and a prefix command doing the same.",
}

const names = process.argv.length > 2 ? process.argv.slice(2) : undefined
const ai = createGatewayClient()

const results = await Promise.all(
  Object.entries(PROMPTS)
    .filter(([name]) => !names || names.includes(name))
    .map(async ([name, prompt]) => {
      const startedAt = Date.now()
      const row = { name, seconds: 0, calls: 0, input: 0, output: 0 }
      let warnings: string[]

      try {
        const bot = await generateBot(
          {
            prompt,
            options: {
              runtime: "node",
              packageManager: "npm",
              database: "auto",
            },
          },
          {
            ai,
            onUsage: (usage) => {
              row.calls++
              row.input += usage.inputTokens + usage.cacheReadTokens
              row.output += usage.outputTokens
            },
          },
        )
        warnings = bot.warnings
      } catch (error) {
        warnings = [`Failed: ${(error as Error).message}`]
      }

      row.seconds = Math.round((Date.now() - startedAt) / 1000)
      return { row, warnings }
    }),
)

console.table(
  results.map(({ row, warnings }) => ({ ...row, warnings: warnings.length })),
)

for (const { row, warnings } of results) {
  for (const warning of warnings) console.log(`${row.name}: ${warning}`)
}

if (results.some(({ warnings }) => warnings.length)) process.exitCode = 1
