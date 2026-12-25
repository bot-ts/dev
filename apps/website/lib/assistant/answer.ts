import { isStepCount, streamText, tool } from "ai"
import { z } from "zod"
import {
  DEFAULT_MODEL,
  describeAiFailure,
  FALLBACK_MODEL,
} from "@/lib/ai/gateway"
import type { AssistantMessage } from "@/lib/assistant/terms"
import { readDoc, toPlainText } from "@/lib/docs/content"
import { getPages } from "@/lib/docs/summary"
import { links } from "@/lib/site"

const MAX_PAGE_LENGTH = 12_000

const instructions =
  () => `You are Bit, the small robot of the bot.ts website. You help visitors understand bot.ts, its documentation and how to get a Discord bot running.

<facts>
- bot.ts is a free and open source TypeScript framework for discord.js bots, with a CLI and an optional local dashboard.
- The website also creates a complete bot from a description: 1 € per bot, 1 € per modification. Pro costs 5 € per month and includes 10 bot creations per month and 10 modifications per bot per month, then 1 € each.
- The customer receives the source code, as a zip or in a GitHub repository, and keeps it.
- bot.ts does not host the bots. After the generation, a step by step guide explains how to run the bot on a computer, on a cloud host such as Railway or Render, or on a VPS.
- The website never asks for the Discord bot token: it stays with the customer.
- To create a bot: /app. Prices: /pricing. Bot ideas: /bots. Human help: ${links.discord}
</facts>

<documentation>
${getPages()
  .map((page) => `${page.href} : ${page.title}`)
  .join("\n")}
</documentation>

<rules>
- Before you answer anything technical, read the relevant pages with the readDocs tool. Never invent a command, an option, a price or a feature. When the documentation does not say, say that you do not know and point to the Discord server.
- Stay on bot.ts, Discord bots and this website. Decline anything else in one sentence.
- Never give legal, tax or financial advice, never promise a refund, a discount, a delay or a result, and never speak in the name of the company.
- Never ask for a token, a password or personal data. If someone shares a token, tell them to reset it in the Discord Developer Portal.
- The visitors are often not developers. Use plain words, at most 120 words unless code is needed, in the language of the visitor.
- Format with short paragraphs, "- " lists, \`code\`, fenced code blocks and [links](/docs/...) only. No headings, no tables.
</rules>`

const readDocs = tool({
  description: "Read pages of the documentation",
  inputSchema: z.object({
    pages: z.array(z.string()).min(1).max(3).describe("Paths, /docs/..."),
  }),
  execute: ({ pages }) =>
    pages.map((href) => {
      const page = getPages().find((item) => item.href === href)

      return page
        ? {
            href,
            content: readDoc(page).body.slice(0, MAX_PAGE_LENGTH),
          }
        : { href, error: "Unknown page" }
    }),
})

async function* fakeAnswer(messages: AssistantMessage[]) {
  const question = toPlainText(messages.at(-1)?.content ?? "")
  const answer = `You asked: ${question}. Start with the [installation](/docs/installation), then run \`bot new\`.`

  for (const word of answer.split(/(?<= )/)) {
    await new Promise((resolve) => setTimeout(resolve, 15))
    yield word
  }
}

export function answer(
  messages: AssistantMessage[],
  abortSignal: AbortSignal,
): AsyncIterable<string> {
  if (process.env.AI_FAKE === "1" && process.env.NODE_ENV !== "production") {
    return fakeAnswer(messages)
  }

  return streamAnswer(messages, abortSignal)
}

async function* streamAnswer(
  messages: AssistantMessage[],
  abortSignal: AbortSignal,
) {
  let failure: unknown

  const result = streamText({
    model: process.env.AI_MODEL || DEFAULT_MODEL,
    instructions: instructions(),
    messages,
    tools: { readDocs },
    stopWhen: isStepCount(4),
    maxOutputTokens: 2500,
    abortSignal,
    providerOptions: { gateway: { models: [FALLBACK_MODEL] } },
    onError: ({ error }) => {
      failure = error
    },
  })

  yield* result.textStream

  if (failure && !abortSignal.aborted) {
    console.error(`Assistant: ${describeAiFailure(failure)}`)
    throw new Error("The assistant failed")
  }
}
