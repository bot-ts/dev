// resolution of the files owned by the bot project, from the process directory

import fs from "node:fs"
import path from "node:path"
import url from "node:url"
import dotenv from "dotenv"

dotenv.config({
  path: path.join(process.cwd(), ".env"),
  override: false,
  quiet: true,
})

/**
 * The project runs from "dist" if the entry point is inside it or if there is no "src"
 */
function isDistRun(): boolean {
  const entry = process.argv[1]
  const dist = path.join(process.cwd(), "dist") + path.sep

  return (
    (!!entry && path.resolve(entry).startsWith(dist)) ||
    !fs.existsSync(path.join(process.cwd(), "src"))
  )
}

export function userSrcPath(..._path: string[]): string {
  return path.join(process.cwd(), isDistRun() ? "dist" : "src", ..._path)
}

export async function importUserFile<T>(name: string): Promise<T | undefined> {
  for (const extension of isDistRun() ? [".js"] : [".ts", ".js"]) {
    const filepath = userSrcPath(name + extension)

    if (fs.existsSync(filepath))
      return (await import(url.pathToFileURL(filepath).href)) as T
  }
}
