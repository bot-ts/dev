import { expect, test } from "bun:test"
import { MockLanguageModelV4 } from "ai/test"
import { z } from "zod"
import type { Usage } from "@/lib/ai/client"
import { createGatewayClient } from "@/lib/ai/gateway"

type Reason = "stop" | "length" | "content-filter"

const answer = (text: string, reason: Reason = "stop") => ({
  content: [{ type: "text" as const, text }],
  finishReason: { unified: reason, raw: reason },
  usage: {
    inputTokens: { total: 100, noCache: 40, cacheRead: 60, cacheWrite: 0 },
    outputTokens: { total: 20, text: 15, reasoning: 5 },
  },
  warnings: [],
})

function setup(...answers: ReturnType<typeof answer>[]) {
  const usages: Usage[] = []
  const model = new MockLanguageModelV4({
    doGenerate: async () => {
      const next = answers.shift()
      if (!next) throw new Error("Unexpected call")
      return next
    },
  })
  const run = () =>
    createGatewayClient(model).structured({
      task: "fill",
      system: "system",
      prompt: "prompt",
      schema: z.object({ content: z.string() }),
      maxTokens: 1000,
      onUsage: (usage) => usages.push(usage),
    })

  return { run, usages, model }
}

test("returns the structured output and its usage", async () => {
  const { run, usages, model } = setup(answer('{"content":"ok"}'))

  expect(await run()).toEqual({ content: "ok" })
  expect(usages).toEqual([
    {
      inputTokens: 40,
      outputTokens: 20,
      cacheReadTokens: 60,
      cacheWriteTokens: 0,
    },
  ])
  expect(model.doGenerateCalls[0]?.responseFormat?.type).toBe("json")
})

test("asks again once when the output does not match the schema", async () => {
  const { run, usages } = setup(answer("oops"), answer('{"content":"ok"}'))

  expect(await run()).toEqual({ content: "ok" })
  expect(usages).toHaveLength(2)
})

test("gives up after two invalid outputs", async () => {
  const { run, usages } = setup(answer("oops"), answer('{"other":1}'))

  await expect(run()).rejects.toThrow("does not match the schema")
  expect(usages).toHaveLength(2)
})

test("does not ask again after a refused or truncated answer", async () => {
  const refused = setup(answer("no", "content-filter"))
  const truncated = setup(answer('{"con', "length"))

  await expect(refused.run()).rejects.toThrow("declined")
  await expect(truncated.run()).rejects.toThrow("did not finish")
  expect([...refused.usages, ...truncated.usages]).toHaveLength(2)
})
