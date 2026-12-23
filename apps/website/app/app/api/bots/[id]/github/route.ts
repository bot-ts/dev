import { NextResponse } from "next/server"
import { z } from "zod"
import { readJson, requireSession, route } from "@/lib/api"
import { AppError } from "@/lib/errors"
import { isRepoName, pushToGitHub } from "@/lib/github"
import { prisma } from "@/lib/prisma"

export const maxDuration = 300

const schema = z.object({
  repo: z.string().refine(isRepoName, "Invalid repository name"),
  private: z.boolean().default(true),
  overwrite: z.boolean().default(false),
})

export const POST = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const { userId } = await requireSession(request)
    const { id } = await params
    const body = await readJson(request, schema)
    const bot = await prisma.bot.findFirst({
      where: { id, userId },
      include: {
        files: { select: { path: true, content: true } },
        revisions: { orderBy: { createdAt: "desc" }, take: 1 },
        jobs: {
          where: { status: "done", type: "modify" },
          select: { result: true },
        },
      },
    })

    if (!bot?.files.length) throw new AppError(404, "Bot not found")

    const account = await prisma.account.findFirst({
      where: { userId, provider: "github" },
    })

    if (!account?.access_token) {
      throw new AppError(403, "Link your GitHub account", "github_unlinked")
    }

    const deleted = bot.jobs.flatMap(
      (job) => (job.result as { deleted?: string[] } | null)?.deleted ?? [],
    )
    const result = await pushToGitHub({
      token: account.access_token,
      repo: body.repo,
      private: body.private,
      overwrite: body.overwrite,
      linkedRepo: bot.githubRepo,
      files: bot.files,
      deleted,
      message: bot.revisions[0]?.summary.slice(0, 200) || "Update the bot",
    })

    await prisma.bot.update({
      where: { id },
      data: { githubRepo: result.repo },
    })

    return NextResponse.json(result)
  },
)
