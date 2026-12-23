import type { z } from "zod"

export interface Usage {
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

export interface StructuredRequest<T> {
  task: "plan" | "changes" | "fill"
  system: string
  prompt: string
  schema: z.ZodType<T>
  maxTokens: number
  /** Called for every billed response, including the unusable ones */
  onUsage?: (usage: Usage) => unknown
}

export interface AiClient {
  structured<T>(request: StructuredRequest<T>): Promise<T>
}

export class AiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AiError"
  }
}

export const emptyUsage = (): Usage => ({
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
})
