import fs from "node:fs"
import path from "node:path"

export interface VirtualFile {
  path: string
  content: string
}

export interface ProjectFs {
  read(filepath: string): string | undefined
  write(filepath: string, content: string): void
  exists(filepath: string): boolean
  remove(filepath: string): void
  list(directory?: string): string[]
}

function normalize(filepath: string) {
  const normalized = path.posix.normalize(filepath.replace(/\\/g, "/"))

  if (
    normalized === ".." ||
    normalized.startsWith("../") ||
    path.posix.isAbsolute(normalized)
  ) {
    throw new Error(`Path "${filepath}" is outside of the project`)
  }

  return normalized
}

export class VirtualFs implements ProjectFs {
  private files = new Map<string, string>()

  constructor(files: VirtualFile[] = []) {
    for (const file of files) this.write(file.path, file.content)
  }

  read(filepath: string) {
    return this.files.get(normalize(filepath))
  }

  write(filepath: string, content: string) {
    this.files.set(normalize(filepath), content)
  }

  exists(filepath: string) {
    return this.files.has(normalize(filepath))
  }

  remove(filepath: string) {
    const target = normalize(filepath)

    for (const key of this.files.keys()) {
      if (key === target || key.startsWith(`${target}/`)) this.files.delete(key)
    }
  }

  list(directory?: string) {
    const prefix = directory ? `${normalize(directory)}/` : ""

    return [...this.files.keys()].filter((key) => key.startsWith(prefix)).sort()
  }

  toFiles(): VirtualFile[] {
    return this.list().map((key) => ({
      path: key,
      content: this.files.get(key) as string,
    }))
  }
}

export class DiskFs implements ProjectFs {
  constructor(readonly root: string) {}

  private resolve(filepath: string) {
    return path.join(this.root, normalize(filepath))
  }

  read(filepath: string) {
    try {
      return fs.readFileSync(this.resolve(filepath), "utf8")
    } catch {
      return undefined
    }
  }

  write(filepath: string, content: string) {
    const target = this.resolve(filepath)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content, "utf8")
  }

  exists(filepath: string) {
    return fs.existsSync(this.resolve(filepath))
  }

  remove(filepath: string) {
    fs.rmSync(this.resolve(filepath), { recursive: true, force: true })
  }

  list(directory = ".") {
    const base = this.resolve(directory)

    if (!fs.existsSync(base)) return []

    return fs
      .readdirSync(base, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) =>
        path
          .relative(this.root, path.join(entry.parentPath, entry.name))
          .replace(/\\/g, "/"),
      )
      .sort()
  }
}
