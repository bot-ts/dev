import type { AiClient } from "@/lib/ai/client"
import { createFakeClient } from "@/lib/ai/fake"
import { createGatewayClient } from "@/lib/ai/gateway"

export function getAiClient(): AiClient {
  if (process.env.AI_FAKE === "1") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AI_FAKE is only meant for local development")
    }

    return createFakeClient({ delay: 700 })
  }

  return createGatewayClient()
}
