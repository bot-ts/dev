import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  type AddElementOptions,
  addElementToFs,
  type ElementInfo,
  listElementsFromFs,
} from "./elements.js"
import { type VirtualFile, VirtualFs } from "./fs.js"
import {
  configureProject,
  type DatabaseClient,
  type PackageManager,
  type Runtime,
} from "./project.js"
import {
  downloadTemplate,
  readTemplate,
  resolveWorkspaceDependencies,
} from "./template.js"

export type { AddElementOptions, ElementType } from "./elements.js"
export type { VirtualFile } from "./fs.js"
export type { DatabaseClient, PackageManager, Runtime } from "./project.js"

export interface CreateProjectOptions {
  name: string
  description?: string
  prefix?: string
  locale?: string
  runtime: Runtime
  packageManager: PackageManager
  database: { client: DatabaseClient | null }
  template: { type: "local"; path: string } | { type: "npm"; version: string }
}

const DATABASE_DEFAULTS = {
  sqlite3: {},
  pg: {
    host: "127.0.0.1",
    port: "5432",
    user: "postgres",
    password: "",
    database: "postgres",
  },
  mysql2: {
    host: "127.0.0.1",
    port: "3306",
    user: "root",
    password: "",
    database: "database",
  },
}

function loadTemplate(template: CreateProjectOptions["template"]) {
  if (template.type === "local") {
    const files = readTemplate(template.path)
    resolveWorkspaceDependencies(files, template.path)
    return files
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bot-ts-template-"))

  try {
    downloadTemplate(template.version, tmpDir)
    const files = readTemplate(tmpDir)
    resolveWorkspaceDependencies(files, tmpDir)
    return files
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

export async function createProject(
  options: CreateProjectOptions,
): Promise<VirtualFile[]> {
  if (!/^[a-z][a-z0-9-]*$/.test(options.name)) {
    throw new Error(`Invalid bot name (must be kebab-case): "${options.name}"`)
  }

  const { client } = options.database

  if (client !== null && !Object.hasOwn(DATABASE_DEFAULTS, client)) {
    throw new Error(`Invalid database client: "${client}"`)
  }

  const files = loadTemplate(options.template)

  configureProject(files, {
    name: options.name,
    description: options.description,
    prefix: options.prefix,
    locale: options.locale,
    engine: {
      runtime: options.runtime,
      packageManager: options.packageManager,
    },
    database: { client, ...(client ? DATABASE_DEFAULTS[client] : {}) },
  })

  return files.toFiles()
}

export async function addElement(
  files: VirtualFile[],
  options: AddElementOptions,
): Promise<{
  files: VirtualFile[]
  created: string[]
  modified: string[]
}> {
  const project = new VirtualFs(files)
  const result = addElementToFs(project, options)

  return { files: project.toFiles(), ...result }
}

export function listElements(files: VirtualFile[]): ElementInfo[] {
  return listElementsFromFs(new VirtualFs(files))
}
