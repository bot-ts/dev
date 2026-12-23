import { after, NextResponse } from "next/server"
import { assertBotScope, requireCaller, route } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { reconcileJob } from "@/lib/jobs/run"
import { triggerJob } from "@/lib/jobs/trigger"
import { jobView } from "@/lib/jobs/view"
import { prisma } from "@/lib/prisma"

export const GET = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const caller = await requireCaller(request)
    const { id } = await params
    const found = await prisma.job.findFirst({
      where: { id, userId: caller.userId },
    })

    if (!found) throw new AppError(404, "Job not found")

    assertBotScope(caller, found.botId)

    const { job, retrigger } = await reconcileJob(prisma, found)

    if (retrigger) after(() => triggerJob(job.id))

    return NextResponse.json(jobView(job), {
      headers: { "Cache-Control": "no-store" },
    })
  },
)
