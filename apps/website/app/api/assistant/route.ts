import { z } from "zod"
import { assertSameOrigin, readJson, route } from "@/lib/api"
import { answer } from "@/lib/assistant/answer"
import {
  MAX_MESSAGES,
  MAX_QUESTION_LENGTH,
  TERMS_VERSION,
} from "@/lib/assistant/terms"
import { consumeQuestion } from "@/lib/assistant/usage"
import { AppError } from "@/lib/errors"
import { prisma } from "@/lib/prisma"

export const maxDuration = 60

const bodySchema = z.object({
  acceptedTerms: z.literal(TERMS_VERSION, "Accept the notice first"),
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({
          role: z.literal("user"),
          content: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
        }),
        z.object({
          role: z.literal("assistant"),
          content: z.string().min(1).max(8000),
        }),
      ]),
    )
    .min(1)
    .max(MAX_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === "user", "Ask a question"),
})

export const POST = route(async (request: Request) => {
  assertSameOrigin(request)

  const { messages } = await readJson(request, bodySchema)

  await consumeQuestion(prisma, request)

  const chunks = answer(messages, request.signal)[Symbol.asyncIterator]()
  const unavailable = () =>
    new AppError(502, "Bit cannot answer right now. Try again in a minute.")

  // wait for the first words: a failure can still be a proper error response
  const first = await chunks.next().catch(() => {
    throw unavailable()
  })

  if (first.done) throw unavailable()

  const encoder = new TextEncoder()

  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(first.value))
      },
      async pull(controller) {
        const { done, value } = await chunks.next()
        if (done) controller.close()
        else controller.enqueue(encoder.encode(value))
      },
      async cancel() {
        await chunks.return?.()
      },
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  )
})
