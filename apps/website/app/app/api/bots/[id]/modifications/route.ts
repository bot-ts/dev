import { z } from "zod"
import {
  assertBotScope,
  promptSchema,
  readJson,
  requireCaller,
  route,
} from "@/lib/api"
import { MAX_IMPORT_BYTES, MAX_IMPORT_FILES } from "@/lib/files"
import { startJob } from "@/lib/jobs/start"

const schema = z.object({
  prompt: promptSchema,
  files: z
    .array(z.object({ path: z.string(), content: z.string() }))
    .max(MAX_IMPORT_FILES)
    .optional(),
})

export const POST = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const caller = await requireCaller(request)
    const { id } = await params

    assertBotScope(caller, id)

    // the JSON encoding of 2 MB of sources can be larger than 2 MB
    const { prompt, files } = await readJson(
      request,
      schema,
      MAX_IMPORT_BYTES * 2,
    )

    return startJob({
      userId: caller.userId,
      type: "modify",
      botId: id,
      prompt,
      files,
    })
  },
)
