import Anthropic from "@anthropic-ai/sdk"
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod"
import { type AiClient, AiError, type StructuredRequest } from "@/lib/ai/client"

export const DEFAULT_MODEL = "claude-opus-5-6"

const EFFORTS = ["low", "medium", "high", "xhigh", "max"] as const

type Effort = (typeof EFFORTS)[number]

function readEffort(): Effort {
  const value = process.env.ANTHROPIC_EFFORT as Effort
  return EFFORTS.includes(value) ? value : "medium"
}

export function createClaudeClient(
  anthropic: Anthropic = new Anthropic({ maxRetries: 3 }),
): AiClient {
  const request = async <T>(input: StructuredRequest<T>) => {
    const { type, schema } = betaZodOutputFormat(input.schema)

    const message = await anthropic.beta.messages
      .stream({
        model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
        max_tokens: input.maxTokens,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        thinking: { type: "adaptive" },
        output_config: {
          effort: readEffort(),
          format: { type, schema },
        },
        system: [
          {
            type: "text",
            text: input.system,
            cache_control: { type: "ephemeral" },
          },
        ],
        messages: [{ role: "user", content: input.prompt }],
      })
      .finalMessage()

    await input.onUsage?.({
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
      cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: message.usage.cache_creation_input_tokens ?? 0,
    })

    return message
  }

  return {
    async structured<T>(input: StructuredRequest<T>) {
      let message = await request(input)

      // the SDK does not retry it, and a second attempt usually succeeds
      if (message.stop_reason === "schema_enforcement_failed") {
        message = await request(input)
      }

      if (message.stop_reason === "refusal") {
        throw new AiError("The model declined this request, rephrase it")
      }

      if (message.stop_reason !== "end_turn") {
        throw new AiError(`The model did not finish (${message.stop_reason})`)
      }

      const text = message.content.findLast((block) => block.type === "text")

      if (text?.type !== "text") throw new AiError("Empty model response")

      let json: unknown

      try {
        json = JSON.parse(text.text)
      } catch {
        throw new AiError("The model returned invalid JSON")
      }

      const parsed = input.schema.safeParse(json)

      if (!parsed.success) {
        throw new AiError("The model output does not match the schema")
      }

      return parsed.data
    },
  }
}
