import {
  APICallError,
  type FinishReason,
  generateText,
  type LanguageModel,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
} from "ai"
import {
  type AiClient,
  AiError,
  type StructuredRequest,
  type Usage,
} from "@/lib/ai/client"

/**
 * Models covered by the Vercel Token Pass. Any other model of the AI Gateway
 * works too, but is billed to the AI Gateway credits.
 */
export const DEFAULT_MODEL = "zai/glm-5.4"
export const FALLBACK_MODEL = "moonshotai/kimi-k3.1-pro"

/** The fallback providers may keep or train on the prompts unless told otherwise */
export const gatewayOptions = {
  models: [FALLBACK_MODEL],
  zeroDataRetention: true,
  disallowPromptTraining: true,
}

/** The gateway authenticates with the OIDC token of the deployment */
export function createGatewayClient(
  model: LanguageModel = process.env.AI_MODEL || DEFAULT_MODEL,
): AiClient {
  return {
    async structured<T>(input: StructuredRequest<T>) {
      const attempt = async () => {
        const result = await generateText({
          model,
          instructions: input.system,
          prompt: input.prompt,
          output: Output.object({ schema: input.schema }),
          maxOutputTokens: input.maxTokens,
          maxRetries: 3,
          providerOptions: { gateway: gatewayOptions },
        })

        await input.onUsage?.(toUsage(result.usage))
        assertFinished(result.finishReason)

        return result.output
      }

      // open models sometimes miss the schema, a second attempt usually succeeds
      for (let left = 1; ; left--) {
        try {
          return await attempt()
        } catch (error) {
          if (!isInvalidOutput(error)) throw error

          if (NoObjectGeneratedError.isInstance(error)) {
            if (error.usage) await input.onUsage?.(toUsage(error.usage))
            assertFinished(error.finishReason ?? "stop")
          }

          if (left === 0) {
            throw new AiError("The model output does not match the schema")
          }
        }
      }
    },
  }
}

type ModelUsage = Awaited<ReturnType<typeof generateText>>["usage"]

function toUsage(usage: ModelUsage): Usage {
  const cacheReadTokens = usage.inputTokenDetails.cacheReadTokens ?? 0
  const cacheWriteTokens = usage.inputTokenDetails.cacheWriteTokens ?? 0

  return {
    inputTokens: Math.max(
      (usage.inputTokens ?? 0) - cacheReadTokens - cacheWriteTokens,
      0,
    ),
    outputTokens: usage.outputTokens ?? 0,
    cacheReadTokens,
    cacheWriteTokens,
  }
}

const isInvalidOutput = (error: unknown) =>
  NoObjectGeneratedError.isInstance(error) ||
  NoOutputGeneratedError.isInstance(error)

function assertFinished(reason: FinishReason) {
  if (reason === "content-filter") {
    throw new AiError("The model declined this request, rephrase it")
  }

  if (reason !== "stop") {
    throw new AiError(`The model did not finish (${reason})`)
  }
}

/** Safe to log: no prompt nor response */
export function describeAiFailure(error: unknown) {
  const cause =
    error instanceof Error && "lastError" in error ? error.lastError : error

  if (APICallError.isInstance(cause)) {
    return `${cause.name} status=${cause.statusCode}`
  }

  if (cause instanceof Error) {
    const status = "statusCode" in cause ? ` status=${cause.statusCode}` : ""
    return `${cause.name}${status}`
  }

  return "unknown"
}
