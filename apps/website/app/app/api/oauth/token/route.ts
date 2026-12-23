import { NextResponse } from "next/server"
import { z } from "zod"
import { errorResponse } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { exchangeCode, refreshTokens } from "@/lib/oauth/service"
import { prisma } from "@/lib/prisma"

const schema = z.discriminatedUnion("grant_type", [
  z.object({
    grant_type: z.literal("authorization_code"),
    code: z.string().min(1),
    code_verifier: z.string().min(1),
    redirect_uri: z.string().min(1),
  }),
  z.object({
    grant_type: z.literal("refresh_token"),
    refresh_token: z.string().min(1),
  }),
])

const noStore = { "Cache-Control": "no-store" }

/** JSON as sent by the dashboard, or the form encoding of RFC 6749 */
async function readBody(request: Request) {
  const text = await request.text()

  if (text.length > 4096) {
    throw new AppError(413, "The request is too large", "invalid_request")
  }

  if (
    request.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  ) {
    return Object.fromEntries(new URLSearchParams(text))
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new AppError(400, "Invalid JSON", "invalid_request")
  }
}

export async function POST(request: Request) {
  try {
    const body = schema.parse(await readBody(request))
    const tokens =
      body.grant_type === "authorization_code"
        ? await exchangeCode(prisma, {
            code: body.code,
            codeVerifier: body.code_verifier,
            redirectUri: body.redirect_uri,
          })
        : await refreshTokens(prisma, body.refresh_token)

    return NextResponse.json(tokens, { headers: noStore })
  } catch (error) {
    // RFC 6749 error format
    if (error instanceof AppError && error.code) {
      return NextResponse.json(
        { error: error.code, error_description: error.message },
        { status: error.status, headers: noStore },
      )
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "invalid_request" },
        { status: 400, headers: noStore },
      )
    }

    return errorResponse(error)
  }
}
