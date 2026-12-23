import { NextResponse } from "next/server"
import { assertBotScope, requireCaller, route } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { botStatus } from "@/lib/oauth/service"
import { prisma } from "@/lib/prisma"

export const GET = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const caller = await requireCaller(request)
    const { id } = await params

    assertBotScope(caller, id)

    const bot = await prisma.bot.findFirst({
      where: { id, userId: caller.userId },
      select: { id: true },
    })

    if (!bot) throw new AppError(404, "Bot not found")

    return NextResponse.json(
      {
        botId: bot.id,
        ...(await botStatus(prisma, caller.userId, bot.id)),
      },
      { headers: { "Cache-Control": "no-store" } },
    )
  },
)
