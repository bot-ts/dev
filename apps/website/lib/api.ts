import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { AppError } from "@/lib/errors"
import { verifyAccessToken } from "@/lib/oauth/service"
import { prisma } from "@/lib/prisma"

export interface Caller {
  userId: string
  /** set for a local dashboard: its token only gives access to this bot */
  botId?: string
}

/** SameSite=Lax does not protect from other subdomains of the same site */
export function assertSameOrigin(request: Request) {
  if (request.method === "GET" || request.method === "HEAD") return

  const origin = request.headers.get("origin")
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host")

  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    throw new AppError(403, "Cross origin request refused")
  }
}

export async function requireSession(request: Request): Promise<Caller> {
  const session = await auth()

  if (!session?.user?.id) throw new AppError(401, "Sign in required")

  assertSameOrigin(request)

  return { userId: session.user.id }
}

/** Bearer token of a local dashboard, or session of the website */
export async function requireCaller(request: Request): Promise<Caller> {
  const authorization = request.headers.get("authorization")

  if (!authorization) return requireSession(request)

  const token = /^Bearer (\S+)$/i.exec(authorization)?.[1]
  const caller = token ? await verifyAccessToken(prisma, token) : null

  if (!caller) throw new AppError(401, "Invalid or expired token")

  return caller
}

export function assertBotScope(caller: Caller, botId: string | null) {
  if (caller.botId && caller.botId !== botId) {
    throw new AppError(403, "This token does not give access to this bot")
  }
}

export async function readJson<T>(
  request: Request,
  schema: z.ZodType<T>,
  maxBytes = 64 * 1024,
): Promise<T> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new AppError(415, "A JSON body is expected")
  }

  const text = await request.text()

  if (Buffer.byteLength(text) > maxBytes) {
    throw new AppError(413, "The request is too large")
  }

  let body: unknown

  try {
    body = JSON.parse(text)
  } catch {
    throw new AppError(400, "Invalid JSON")
  }

  return schema.parse(body)
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    )
  }

  if (error instanceof z.ZodError) {
    const issue = error.issues[0]

    return NextResponse.json(
      { error: `${issue.path.join(".") || "body"}: ${issue.message}` },
      { status: 400 },
    )
  }

  console.error(error instanceof Error ? error.stack : "Unknown error")

  return NextResponse.json({ error: "Internal error" }, { status: 500 })
}

export function route<C>(
  handler: (request: Request, context: C) => Promise<Response>,
) {
  return async (request: Request, context: C) => {
    try {
      return await handler(request, context)
    } catch (error) {
      return errorResponse(error)
    }
  }
}

export const textFile = (name: string, text: string) =>
  new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  })

export const promptSchema = z.string().trim().min(3).max(10_000)
