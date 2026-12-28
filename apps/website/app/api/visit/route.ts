import { z } from "zod"
import { isRobot, recordVisit } from "@/lib/admin/visits"
import { assertSameOrigin, readJson, route } from "@/lib/api"
import { getPages } from "@/lib/docs/summary"
import { legalPages } from "@/lib/legal"
import { sitePages } from "@/lib/marketing"
import { prisma } from "@/lib/prisma"

const bodySchema = z.object({
  path: z.string().max(300),
  source: z.string().max(300).optional(),
})

let paths: Set<string> | undefined

const publicPaths = () => {
  paths ??= new Set([
    ...sitePages.map(({ path }) => path),
    ...legalPages.map(({ path }) => path),
    ...getPages().map(({ href }) => href),
  ])
  return paths
}

export const POST = route(async (request: Request) => {
  assertSameOrigin(request)

  const visit = await readJson(request, bodySchema, 1024)

  if (!isRobot(request) && publicPaths().has(visit.path)) {
    await recordVisit(prisma, visit)
  }

  return new Response(null, { status: 204 })
})
