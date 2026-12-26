import { addElement } from "@ghom/bot.ts-cli"
import type { AiClient, Usage } from "@/lib/ai/client"
import { SYSTEM_PROMPT } from "@/lib/ai/reference"
import {
  type BotPlan,
  changesSchema,
  fillSchema,
  type PlannedElement,
  planSchema,
} from "@/lib/ai/schemas"
import {
  isForbiddenPath,
  isSafeProjectPath,
  type ProjectFile,
} from "@/lib/files"
import { formatChanged } from "@/lib/generation/format"
import {
  type BotOptions,
  createBaseProject,
  type Database,
  fromMap,
  readPackageJson,
  toKebabCase,
  toMap,
} from "@/lib/generation/project"
import { type CompileError, typecheck } from "@/lib/generation/typecheck"
import {
  readImports,
  resolveImport,
  validateFile,
} from "@/lib/generation/validate"

export const MAX_ELEMENTS = 30
export const MAX_EDITS = 30
const CONCURRENCY = 3
const MAX_REPAIRS = 2
const MAX_CONTEXT_CHARS = 250_000
const MAX_RELATED_CHARS = 100_000

/** Names of the native elements of the template */
const RESERVED_NAMES: Record<string, string[]> = {
  command: ["database", "eval", "help", "info", "terminal", "turn"],
  slash: ["help", "ping"],
}

export type Progress =
  | { step: "planning" | "scaffolding" | "validating" | "done" }
  | { step: "filling"; done: number; total: number }

export interface GenerationContext {
  ai: AiClient
  onUsage?: (usage: Usage) => unknown
  onProgress?: (progress: Progress) => unknown
}

interface Target {
  path: string
  intent: string
  uses: string[]
}

async function mapLimit<T>(
  items: T[],
  limit: number,
  run: (item: T) => Promise<unknown>,
) {
  const queue = [...items]

  await Promise.all(
    Array.from({ length: Math.min(limit, queue.length) }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        try {
          await run(item)
        } catch (error) {
          queue.length = 0
          throw error
        }
      }
    }),
  )
}

function elementParams(element: PlannedElement): Record<string, unknown> {
  switch (element.type) {
    case "command":
      return {
        channelType: element.channelType ?? "all",
        botOwnerOnly: element.botOwnerOnly,
      }
    case "slash":
      return {
        botOwnerOnly: element.botOwnerOnly,
        guildOnly: element.guildOnly,
        withSubs: element.hasOptions,
      }
    case "listener":
      return { event: element.event ?? undefined, once: element.once }
    case "button":
      return {
        label: element.buttonLabel ?? element.name,
        params: Object.fromEntries(
          element.buttonParams.map((param) => [param.name, param.type]),
        ),
      }
    case "cron":
      return { schedule: element.cronSchedule ?? "daily" }
    case "table":
      return {
        columns: element.columns.length
          ? Object.fromEntries(
              element.columns.map((column) => [
                column.name,
                {
                  category: column.category,
                  typeFn: column.type,
                  required: column.required,
                  unique: column.unique,
                  auto:
                    column.category === "primary" && column.type === "integer",
                  tableName: column.relatedTable ?? undefined,
                  tableColumn: column.relatedColumn ?? undefined,
                  deleteCascade: column.deleteCascade,
                },
              ]),
            )
          : undefined,
      }
    default:
      return {}
  }
}

const isTemplate = ({ path }: ProjectFile) => path.startsWith("templates/")

/**
 * Always render with the templates of the site, not the ones of the project,
 * which can come from the user.
 */
async function withOwnTemplates(files: ProjectFile[], options: BotOptions) {
  const base = await createBaseProject({
    ...options,
    name: "bot",
    database: null,
  })

  return [
    ...files.filter((file) => !isTemplate(file)),
    ...base.filter(isTemplate),
  ]
}

async function scaffold(
  project: ProjectFile[],
  options: BotOptions,
  elements: PlannedElement[],
  warnings: string[],
) {
  const files = await withOwnTemplates(project, options)
  const targets: (Target & { type: PlannedElement["type"] })[] = []
  let current = files

  // tables first: relations and imports of the other elements rely on them
  const order = ["table", "namespace", "button"]
  const rank = (element: PlannedElement) => {
    const index = order.indexOf(element.type)
    return index === -1 ? order.length : index
  }

  for (const element of [...elements]
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, MAX_ELEMENTS)) {
    const name = toKebabCase(element.name, element.type)

    if (RESERVED_NAMES[element.type]?.includes(name)) {
      warnings.push(
        `${element.type} "${name}" was skipped: it already exists natively`,
      )
      continue
    }

    try {
      const result = await addElement(current, {
        type: element.type,
        name,
        description: element.description.slice(0, 100),
        params: elementParams(element),
      })

      current = result.files

      for (const path of result.created) {
        targets.push({
          type: element.type,
          path,
          intent: `${element.description}\n${element.intent}`,
          uses: element.uses,
        })
      }
    } catch (error) {
      warnings.push(
        `${element.type} "${name}" was skipped: ${(error as Error).message}`,
      )
    }
  }

  return {
    files: [
      ...current.filter((file) => !isTemplate(file)),
      ...project.filter(isTemplate),
    ],
    targets,
  }
}

function addDependencies(
  files: Map<string, string>,
  dependencies: { name: string; version: string }[],
) {
  const added = dependencies.filter(
    ({ name, version }) =>
      /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/.test(name) &&
      /^(latest|[\^~]?\d+(\.[\dx]+){0,2}(-[\w.]+)?)$/.test(version),
  )

  if (!added.length) return

  const packageJson = readPackageJson(files)
  packageJson.dependencies ??= {}

  for (const { name, version } of added) {
    packageJson.dependencies[name] ??= version
  }

  files.set("package.json", JSON.stringify(packageJson, null, 2))
}

/** Files shown to the model, the rest of the template is noise */
const listSources = (files: Map<string, string>) =>
  [...files.keys()].filter(
    (path) => path.startsWith("src/") || path === "package.json",
  )

const tag = (name: string, path: string, content: string) =>
  `<${name} path="${path}">\n${content}\n</${name}>`

/** The files which fit in the budget: each one is paid at every request */
function withinBudget(
  files: Map<string, string>,
  paths: string[],
  budget: number,
) {
  let left = budget

  return paths.filter((path) => {
    left -= files.get(path)?.length ?? 0
    return left >= 0
  })
}

function assertAllowed({ isForbidden }: { isForbidden: boolean }) {
  if (isForbidden) {
    throw new Error("This request breaks the rules of the service")
  }
}

function fillPrompt(
  request: string,
  plan: unknown,
  files: Map<string, string>,
  target: Target,
) {
  const current = files.get(target.path) ?? ""
  const related = new Set(
    [
      ...target.uses,
      ...readImports(current).map((i) => resolveImport(target.path, i) ?? ""),
    ].filter((path) => path !== target.path && files.has(path)),
  )
  const dependencies = Object.keys(readPackageJson(files).dependencies ?? {})

  return [
    `<request>\n${request}\n</request>`,
    `<plan>\n${JSON.stringify(plan)}\n</plan>`,
    `<files>\n${listSources(files).join("\n")}\n</files>`,
    `<dependencies>${dependencies.join(", ")}</dependencies>`,
    ...withinBudget(files, [...related], MAX_RELATED_CHARS).map((path) =>
      tag("context", path, files.get(path) ?? ""),
    ),
    tag("target", target.path, current),
    `<intent>\n${target.intent}\n</intent>`,
    `Write the complete content of ${target.path}.`,
  ].join("\n\n")
}

async function fillFile(
  request: string,
  plan: unknown,
  files: Map<string, string>,
  target: Target,
  context: GenerationContext,
  warnings: string[],
) {
  const previous = files.get(target.path) ?? ""
  const prompt = fillPrompt(request, plan, files, target)
  const ask = async (content: string) => {
    const result = await context.ai.structured({
      task: "fill",
      system: SYSTEM_PROMPT,
      prompt: content,
      schema: fillSchema,
      maxTokens: 32_000,
      onUsage: context.onUsage,
    })

    return result.content
  }

  let content = await ask(prompt)
  let errors = validateFile(target.path, content, previous, files)

  if (errors.length) {
    content = await ask(
      `${prompt}\n\nYour previous answer was rejected.\n${tag("rejected", target.path, content)}\n<errors>\n${errors.join("\n")}\n</errors>`,
    )
    errors = validateFile(target.path, content, previous, files)
  }

  if (errors.length) {
    warnings.push(`${target.path} could not be written: ${errors[0]}`)
    return false
  }

  files.set(target.path, content)
  return true
}

async function fillAll(
  request: string,
  plan: unknown,
  files: Map<string, string>,
  waves: Target[][],
  context: GenerationContext,
  warnings: string[],
) {
  const total = waves.reduce((sum, wave) => sum + wave.length, 0)
  let done = 0
  let written = 0

  await context.onProgress?.({ step: "filling", done, total })

  for (const wave of waves) {
    await mapLimit(wave, CONCURRENCY, async (target) => {
      if (await fillFile(request, plan, files, target, context, warnings)) {
        written++
      }

      await context.onProgress?.({ step: "filling", done: ++done, total })
    })
  }

  if (total > 0 && written === 0) {
    throw new Error("No file could be generated, try to rephrase your request")
  }
}

/** The bot is delivered even when the check itself is broken */
function findTypeErrors(files: Map<string, string>) {
  try {
    return typecheck(files)
  } catch (error) {
    console.error("Unable to check the types of the bot", error)
    return []
  }
}

/** Errors that the job did not introduce: an imported bot can have some */
function withoutKnown(errors: CompileError[], known: CompileError[]) {
  const keys = new Set(known.map(({ path, message }) => `${path}:${message}`))
  return errors.filter(({ path, message }) => !keys.has(`${path}:${message}`))
}

async function repairFile(
  request: string,
  plan: unknown,
  files: Map<string, string>,
  path: string,
  errors: CompileError[],
  context: GenerationContext,
) {
  const current = files.get(path) ?? ""
  const prompt = fillPrompt(request, plan, files, {
    path,
    intent:
      "Fix the TypeScript errors listed below without changing the behavior of the file.",
    uses: errors.flatMap(
      ({ message }) => message.match(/src\/[\w./-]+/g) ?? [],
    ),
  })
  const lines = errors.map(({ line, message }) => `line ${line}: ${message}`)

  try {
    const { content } = await context.ai.structured({
      task: "fill",
      system: SYSTEM_PROMPT,
      prompt: `${prompt}\n\n<errors>\n${lines.join("\n")}\n</errors>`,
      schema: fillSchema,
      maxTokens: 32_000,
      onUsage: context.onUsage,
    })

    if (!validateFile(path, content, current, files).length) return content
  } catch (error) {
    // the bot is already written, a failed repair must not lose it
    console.error(`Unable to repair ${path}`, error)
  }

  return current
}

/** Format the written files, compile the bot and let the model fix its errors */
async function finish(
  request: string,
  plan: unknown,
  files: Map<string, string>,
  before: Map<string, string>,
  context: GenerationContext,
  warnings: string[],
) {
  formatChanged(files, before)

  let errors = findTypeErrors(files)
  const known = errors.some(({ path }) => files.get(path) === before.get(path))
    ? findTypeErrors(before)
    : []
  errors = withoutKnown(errors, known)

  for (let pass = 0; errors.length && pass < MAX_REPAIRS; pass++) {
    const repaired = new Map(files)
    const paths = [...new Set(errors.map(({ path }) => path))].filter(
      isEditable,
    )

    await mapLimit(paths, CONCURRENCY, async (path) => {
      const own = errors.filter((error) => error.path === path)
      repaired.set(
        path,
        await repairFile(request, plan, files, path, own, context),
      )
    })
    formatChanged(repaired, files)

    const left = withoutKnown(findTypeErrors(repaired), known)
    if (left.length >= errors.length) break

    for (const path of paths) files.set(path, repaired.get(path) ?? "")
    errors = left
  }

  for (const path of new Set(errors.map((error) => error.path))) {
    const [first, ...others] = errors.filter((error) => error.path === path)
    const more = others.length ? ` (and ${others.length} more)` : ""
    warnings.push(
      `${path} does not compile, line ${first.line}: ${first.message}${more}`,
    )
  }
}

function toWaves<T extends Target>(targets: T[]) {
  const isDependency = (target: Target) =>
    /^src\/(tables|namespaces|buttons)\/|^src\/(config|types)\.ts$/.test(
      target.path,
    )

  return [
    targets.filter(isDependency),
    targets.filter((target) => !isDependency(target)),
  ]
}

export async function generateBot(
  input: { prompt: string; options: BotOptions },
  context: GenerationContext,
) {
  const { options } = input
  const warnings: string[] = []

  await context.onProgress?.({ step: "planning" })

  const plan: BotPlan = await context.ai.structured({
    task: "plan",
    system: SYSTEM_PROMPT,
    prompt: [
      `<request>\n${input.prompt}\n</request>`,
      `<settings>${JSON.stringify(options)}</settings>`,
      `Plan a new bot answering this request, with at most ${MAX_ELEMENTS} elements. The settings chosen by the user win over your choices.`,
    ].join("\n\n"),
    schema: planSchema,
    maxTokens: 16_000,
    onUsage: context.onUsage,
  })
  assertAllowed(plan)

  await context.onProgress?.({ step: "scaffolding" })

  const needsDatabase = plan.elements.some(
    (element) => element.type === "table",
  )
  const database: Database | null =
    options.database !== "auto"
      ? options.database
      : needsDatabase
        ? (plan.database ?? "sqlite3")
        : null

  const name = toKebabCase(plan.name)
  const description = plan.description.slice(0, 200)
  const prefix = (options.prefix || plan.prefix || ".").slice(0, 5)

  const base = await createBaseProject({
    ...options,
    name,
    description,
    prefix,
    database,
  })
  const scaffolded = await scaffold(base, options, plan.elements, warnings)
  const files = toMap(scaffolded.files)

  addDependencies(files, plan.dependencies)

  const targets: Target[] = [...scaffolded.targets]

  if (plan.configChanges && files.has("src/config.ts")) {
    targets.push({
      path: "src/config.ts",
      intent: plan.configChanges,
      uses: [],
    })
  }

  await fillAll(input.prompt, plan, files, toWaves(targets), context, warnings)
  await context.onProgress?.({ step: "validating" })
  // the files of the template are already formatted
  await finish(input.prompt, plan, files, toMap(base), context, warnings)

  return {
    name,
    description,
    prefix,
    database,
    files: fromMap(files),
    summary: plan.summary,
    warnings,
  }
}

const isEditable = (path: string) =>
  path.startsWith("src/") &&
  path.endsWith(".ts") &&
  !path.startsWith("src/core/") &&
  !path.endsWith(".native.ts") &&
  isSafeProjectPath(path) &&
  !isForbiddenPath(path)

async function addDatabase(files: ProjectFile[], options: BotOptions) {
  const base = await createBaseProject({
    ...options,
    name: "bot",
    database: "sqlite3",
  })
  const map = toMap(files)
  const core = base.find((file) => file.path === "src/core/database.ts")

  if (core) map.set(core.path, core.content)
  addDependencies(map, [{ name: "sqlite3", version: "latest" }])

  return fromMap(map)
}

export async function modifyBot(
  input: { prompt: string; files: ProjectFile[]; options: BotOptions },
  context: GenerationContext,
) {
  const warnings: string[] = []
  const before = toMap(input.files)

  await context.onProgress?.({ step: "planning" })

  const contents = withinBudget(
    before,
    listSources(before).filter(
      (path) => path === "package.json" || isEditable(path),
    ),
    MAX_CONTEXT_CHARS,
  ).map((path) => tag("file", path, before.get(path) ?? ""))

  const changes = await context.ai.structured({
    task: "changes",
    system: SYSTEM_PROMPT,
    prompt: [
      `<files>\n${listSources(before).join("\n")}\n</files>`,
      ...contents,
      `<request>\n${input.prompt}\n</request>`,
      "Plan the smallest set of changes to this bot answering the request: new elements in add, rewrites of existing files (src/config.ts included) in edit.",
    ].join("\n\n"),
    schema: changesSchema,
    maxTokens: 16_000,
    onUsage: context.onUsage,
  })
  assertAllowed(changes)

  await context.onProgress?.({ step: "scaffolding" })

  let project = input.files
  const dependencies = readPackageJson(before).dependencies ?? {}

  if (
    changes.add.some((element) => element.type === "table") &&
    !["sqlite3", "pg", "mysql2"].some((name) => dependencies[name])
  ) {
    project = await addDatabase(project, input.options)
  }

  const scaffolded = await scaffold(
    project,
    input.options,
    changes.add,
    warnings,
  )
  const files = toMap(scaffolded.files)

  addDependencies(files, changes.dependencies)

  for (const path of changes.delete) {
    if (isEditable(path) && !["src/config.ts", "src/index.ts"].includes(path)) {
      files.delete(path)
    }
  }

  const edits = changes.edit.slice(0, MAX_EDITS).filter(({ path }) => {
    const allowed =
      isEditable(path) &&
      files.has(path) &&
      (files.get(path)?.length ?? 0) <= MAX_RELATED_CHARS
    if (!allowed) warnings.push(`${path} cannot be edited`)
    return allowed
  })

  const targets = [...scaffolded.targets, ...edits].filter(
    (target, index, all) =>
      all.findIndex((other) => other.path === target.path) === index,
  )

  await fillAll(
    input.prompt,
    changes,
    files,
    toWaves(targets),
    context,
    warnings,
  )
  await context.onProgress?.({ step: "validating" })
  await finish(input.prompt, changes, files, before, context, warnings)

  const changed = fromMap(files).filter(
    (file) => before.get(file.path) !== file.content,
  )
  const deleted = [...before.keys()].filter((path) => !files.has(path))

  if (!changed.length && !deleted.length) {
    throw new Error("Nothing was changed, try to be more precise")
  }

  return {
    files: fromMap(files),
    changed,
    deleted,
    summary: changes.summary,
    warnings,
  }
}
