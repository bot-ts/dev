import { after, NextResponse } from "next/server"
import { assertBotScope, requireCaller, route } from "@/lib/api"
import { isRefunded } from "@/lib/billing/stripe"
import { AppError } from "@/lib/errors"
import { retryJob } from "@/lib/jobs/run"
import { triggerJob } from "@/lib/jobs/trigger"
import { prisma } from "@/lib/prisma"

export const POST = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const caller = await requireCaller(request)
    const { id } = await params
    const job = await prisma.job.findFirst({
      where: { id, userId: caller.userId },
    })

    if (!job) throw new AppError(404, "Job not found")

    assertBotScope(caller, job.botId)

    if (!(await retryJob(prisma, caller.userId, id, isRefunded))) {
      throw new AppError(409, "This job cannot be retried")
    }

    after(() => triggerJob(id))

    return NextResponse.json({ jobId: id }, { status: 202 })
  },
)
