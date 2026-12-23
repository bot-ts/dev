import { z } from "zod"
import { promptSchema, readJson, requireSession, route } from "@/lib/api"
import { startJob } from "@/lib/jobs/start"

const createSchema = z
  .object({
    type: z.literal("create"),
    prompt: promptSchema,
    runtime: z.enum(["node", "bun", "deno"]),
    packageManager: z.enum(["npm", "yarn", "pnpm", "bun", "deno"]),
    database: z.enum(["auto", "sqlite3", "pg", "mysql2"]),
    prefix: z
      .string()
      .regex(/^[^\s"'`\\]{1,5}$/, "1 to 5 characters without spaces or quotes")
      .optional(),
  })
  .refine(
    (value) => (value.runtime === "deno") === (value.packageManager === "deno"),
    {
      message: "Deno is both the runtime and the package manager",
      path: ["packageManager"],
    },
  )

const modifySchema = z.object({
  type: z.literal("modify"),
  botId: z.string().min(1),
  prompt: promptSchema,
})

export const POST = route(async (request) => {
  const { userId } = await requireSession(request)
  const body = await readJson(
    request,
    z.discriminatedUnion("type", [createSchema, modifySchema]),
  )

  if (body.type === "modify") {
    return startJob({ userId, ...body })
  }

  const { type, prompt, ...options } = body

  return startJob({ userId, type, prompt, options })
})
