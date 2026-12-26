import type { z } from "zod"
import type { AiClient, StructuredRequest } from "@/lib/ai/client"
import type { BotPlan, ChangePlan, PlannedElement } from "@/lib/ai/schemas"

export function element(
  input: Pick<PlannedElement, "type" | "name"> & Partial<PlannedElement>,
): PlannedElement {
  return {
    description: `The ${input.name} ${input.type}`,
    intent: "Do what the name says",
    uses: [],
    event: null,
    once: false,
    channelType: null,
    botOwnerOnly: false,
    guildOnly: false,
    hasOptions: false,
    buttonParams: [],
    buttonLabel: null,
    cronSchedule: null,
    columns: [],
    ...input,
  }
}

export const fakePlan: BotPlan = {
  isForbidden: false,
  name: "coin-bot",
  description: "A demo bot counting coins",
  prefix: "!",
  database: "sqlite3",
  configChanges: null,
  dependencies: [],
  summary: "A bot with a coin balance, a welcome message and a daily report.",
  elements: [
    element({
      type: "table",
      name: "wallet",
      columns: [
        {
          name: "id",
          category: "primary",
          type: "string",
          required: true,
          unique: true,
          relatedTable: null,
          relatedColumn: null,
          deleteCascade: false,
        },
        {
          name: "coins",
          category: "data",
          type: "integer",
          required: true,
          unique: false,
          relatedTable: null,
          relatedColumn: null,
          deleteCascade: false,
        },
      ],
    }),
    element({
      type: "button",
      name: "claim",
      buttonLabel: "Claim",
      buttonParams: [{ name: "amount", type: "number" }],
    }),
    element({
      type: "slash",
      name: "balance",
      uses: ["src/tables/wallet.ts"],
      hasOptions: true,
    }),
    element({ type: "command", name: "daily", channelType: "guild" }),
    element({ type: "listener", name: "welcome", event: "guildMemberAdd" }),
    element({ type: "cron", name: "report", cronSchedule: "daily" }),
  ],
}

export const fakeChanges: ChangePlan = {
  isForbidden: false,
  summary: "Added a leaderboard command.",
  add: [element({ type: "slash", name: "leaderboard" })],
  edit: [],
  delete: [],
  dependencies: [],
}

const target = (prompt: string) => {
  const match = /<target path="([^"]+)">\n([\s\S]*?)\n<\/target>/.exec(prompt)
  if (!match) throw new Error("No target in the prompt")
  return { path: match[1], content: match[2] }
}

/** Deterministic client used by the tests and the local demo (AI_FAKE=1) */
export function createFakeClient(
  overrides: {
    plan?: BotPlan
    changes?: ChangePlan
    fill?: (path: string, skeleton: string, prompt: string) => string
    delay?: number
  } = {},
): AiClient {
  const fill =
    overrides.fill ??
    ((_path: string, skeleton: string) =>
      skeleton.replaceAll("// @botts-fill", "// written by the fake model"))

  return {
    async structured<T>(request: StructuredRequest<T>) {
      if (overrides.delay) {
        await new Promise((resolve) => setTimeout(resolve, overrides.delay))
      }

      let data: unknown

      if (request.task === "plan") data = overrides.plan ?? fakePlan
      else if (request.task === "changes") {
        data = overrides.changes ?? fakeChanges
      } else {
        const { path, content } = target(request.prompt)
        data = { path, content: fill(path, content, request.prompt) }
      }

      await request.onUsage?.({
        inputTokens: 100,
        outputTokens: 50,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
      })

      return (request.schema as z.ZodType<T>).parse(data)
    },
  }
}
