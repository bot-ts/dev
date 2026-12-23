import { after, NextResponse } from "next/server"
import { getAiClient } from "@/lib/ai"
import { route } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { runJob } from "@/lib/jobs/run"
import { JOBS_SECRET_HEADER, triggerJob } from "@/lib/jobs/trigger"
import { safeEqual } from "@/lib/oauth/pkce"
import { prisma } from "@/lib/prisma"

export const maxDuration = 800

/** Internal: answers at once, the job runs after the response */
export const POST = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const secret = process.env.JOBS_SECRET

    if (
      !secret ||
      !safeEqual(request.headers.get(JOBS_SECRET_HEADER) ?? "", secret)
    ) {
      throw new AppError(401, "Unauthorized")
    }

    const { id } = await params
    const ai = getAiClient()

    after(async () => {
      const next = await runJob(prisma, id, ai)
      if (next) await triggerJob(next)
    })

    return NextResponse.json({ ok: true }, { status: 202 })
  },
)
