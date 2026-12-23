import fs from "node:fs"
import path from "node:path"
import { HttpError } from "./http.js"

export interface VirtualFile {
  path: string
  content: string
}

const MAX_SNAPSHOT_SIZE = 2 * 1024 * 1024
const MAX_FILES = 200
const MAX_FILE_SIZE = 1024 * 1024
const MAX_APPLY_SIZE = 5 * 1024 * 1024

const FORBIDDEN_SEGMENTS = [".git", "node_modules", ".botts"]

/**
 * Absolute path of a file of the project, throws if the path leaves the project
 * or targets a protected file
 */
export function resolveProjectPath(root: string, filepath: unknown): string {
  const invalid = () =>
    new HttpError(400, `Rejected file path: ${String(filepath)}`)

  if (typeof filepath !== "string" || !filepath || filepath.length > 512)
    throw invalid()

  if (/[\\\0:]/.test(filepath) || path.posix.isAbsolute(filepath))
    throw invalid()

  const segments = filepath.split("/")

  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        FORBIDDEN_SEGMENTS.includes(segment.toLowerCase()) ||
        segment.toLowerCase().startsWith(".env"),
    )
  )
    throw invalid()

  const realRoot = fs.realpathSync(root)
  const target = path.join(realRoot, ...segments)

  // no symbolic link may lead outside of the project
  let current = realRoot

  for (const segment of segments) {
    current = path.join(current, segment)

    const stats = fs.lstatSync(current, { throwIfNoEntry: false })

    if (!stats) break
    if (stats.isSymbolicLink()) throw invalid()
  }

  return target
}

export function readProjectFile(
  root: string,
  filepath: string,
): VirtualFile | null {
  const target = resolveProjectPath(root, filepath)
  const stats = fs.statSync(target, { throwIfNoEntry: false })

  if (!stats?.isFile() || stats.size > MAX_FILE_SIZE) return null

  return { path: filepath, content: fs.readFileSync(target, "utf-8") }
}

/**
 * Text files of the "src" directory and the package.json
 */
export function snapshotProject(root: string): VirtualFile[] {
  const files: VirtualFile[] = []
  let size = 0

  const add = (filepath: string) => {
    const content = fs.readFileSync(path.join(root, filepath))

    if (content.includes(0)) return

    size += content.length

    if (size > MAX_SNAPSHOT_SIZE)
      throw new HttpError(413, "The project sources exceed 2 MB")

    files.push({ path: filepath, content: content.toString("utf-8") })
  }

  const walk = (directory: string) => {
    if (!fs.existsSync(path.join(root, directory))) return

    for (const entry of fs.readdirSync(path.join(root, directory), {
      withFileTypes: true,
    })) {
      const filepath = `${directory}/${entry.name}`

      if (entry.name.startsWith(".env") || entry.name === "node_modules")
        continue

      if (entry.isDirectory()) walk(filepath)
      else if (entry.isFile()) add(filepath)
    }
  }

  walk("src")

  if (fs.existsSync(path.join(root, "package.json"))) add("package.json")

  return files
}

/**
 * Write and delete files in the project, everything is validated before the
 * first write
 */
export function applyFiles(
  root: string,
  files: unknown,
  deleted: unknown = [],
): { written: string[]; deleted: string[] } {
  if (!Array.isArray(files) || !Array.isArray(deleted))
    throw new HttpError(400, "Invalid files")

  if (files.length + deleted.length > MAX_FILES)
    throw new HttpError(413, "Too many files")

  let size = 0

  const writes = files.map((file) => {
    if (typeof file?.content !== "string")
      throw new HttpError(400, "Invalid file content")

    const length = Buffer.byteLength(file.content)
    size += length

    if (length > MAX_FILE_SIZE || size > MAX_APPLY_SIZE)
      throw new HttpError(413, "Files too large")

    return {
      path: file.path as string,
      target: resolveProjectPath(root, file.path),
      content: file.content as string,
    }
  })

  const removals = deleted.map((filepath) => ({
    path: filepath as string,
    target: resolveProjectPath(root, filepath),
  }))

  for (const file of writes) {
    fs.mkdirSync(path.dirname(file.target), { recursive: true })
    fs.writeFileSync(file.target, file.content)
  }

  for (const file of removals) {
    if (fs.statSync(file.target, { throwIfNoEntry: false })?.isFile())
      fs.rmSync(file.target)
  }

  return {
    written: writes.map((file) => file.path),
    deleted: removals.map((file) => file.path),
  }
}
