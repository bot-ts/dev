import { writeFile } from "node:fs/promises"
import { createFakeClient } from "@/lib/ai/fake"
import { generateBot } from "@/lib/generation/pipeline"

/** Writes the files of a complete bot, as the application generates them */
export async function writeProject(path: string) {
  const { files } = await generateBot(
    {
      prompt: "A bot counting coins",
      options: { runtime: "node", packageManager: "npm", database: "sqlite3" },
    },
    { ai: createFakeClient() },
  )

  await writeFile(path, JSON.stringify(files))
}
