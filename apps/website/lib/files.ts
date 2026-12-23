export interface ProjectFile {
  path: string
  content: string
}

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024
export const MAX_IMPORT_FILES = 1000

const DISCORD_TOKEN =
  /(?<![\w-])[MNO][A-Za-z\d_-]{22,27}\.[A-Za-z\d_-]{6}\.[A-Za-z\d_-]{27,}(?![\w-])/

export const containsDiscordToken = (text: string) => DISCORD_TOKEN.test(text)

export function isSafeProjectPath(path: string) {
  if (!path || path.length > 300 || /[\\\0]/.test(path)) return false

  return path
    .split("/")
    .every((part) => part !== "" && part !== "." && part !== "..")
}

/** Files that may hold secrets or do not belong to the project sources */
export function isForbiddenPath(path: string) {
  const parts = path.split("/")
  const name = parts[parts.length - 1]

  return (
    parts.some((part) => ["node_modules", ".git", ".botts"].includes(part)) ||
    // the database directory of a bot, at its root only
    parts[0] === "data" ||
    (name.startsWith(".env") &&
      name !== ".env.example" &&
      name !== ".env.template")
  )
}

export const byteSize = (files: ProjectFile[]) =>
  files.reduce((size, file) => size + Buffer.byteLength(file.content), 0)

export function findImportError(files: ProjectFile[]): string | null {
  if (files.length > MAX_IMPORT_FILES) return "Too many files"
  if (byteSize(files) > MAX_IMPORT_BYTES)
    return "The files are larger than 2 MB"

  const seen = new Set<string>()

  for (const file of files) {
    if (!isSafeProjectPath(file.path)) return `Invalid path: ${file.path}`
    if (isForbiddenPath(file.path)) return `Forbidden file: ${file.path}`
    if (seen.has(file.path)) return `Duplicate file: ${file.path}`
    if (file.content.includes("\0")) return `Binary file: ${file.path}`

    if (containsDiscordToken(file.content)) {
      return `${file.path} seems to contain a Discord token, remove it`
    }

    seen.add(file.path)
  }

  return null
}
