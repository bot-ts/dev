import { assertBotScope, requireCaller, route } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { launchKit } from "@/lib/launch/kit"
import { prisma } from "@/lib/prisma"
import { zipProject } from "@/lib/zip"

export const GET = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const caller = await requireCaller(request)
    const { id } = await params

    assertBotScope(caller, id)

    const bot = await prisma.bot.findFirst({
      where: { id, userId: caller.userId },
      include: { files: { select: { path: true, content: true } } },
    })

    if (!bot?.files.length) throw new AppError(404, "Bot not found")

    const name = bot.name.replace(/[^\w.-]/g, "-")
    const zip = await zipProject(name, [
      ...bot.files,
      ...launchKit(bot, bot.files),
    ])

    return new Response(new Uint8Array(zip), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${name}.zip"`,
        "Cache-Control": "no-store",
      },
    })
  },
)
