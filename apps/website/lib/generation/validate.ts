import { builtinModules } from "node:module"
import path from "node:path"
import ts from "typescript"
import { containsDiscordToken } from "@/lib/files"
import { readPackageJson } from "@/lib/generation/project"
import { slashErrors } from "@/lib/generation/slash"

export const FILL_MARKER = "@botts-fill"

const CORE_MODULES = [
  "argument",
  "button",
  "client",
  "command",
  "config",
  "cron",
  "database",
  "env",
  "listener",
  "logger",
  "module",
  "pagination",
  "slash",
  "util",
]

const ALIAS_DIRECTORIES: Record<string, string> = {
  "#tables/": "src/tables/",
  "#buttons/": "src/buttons/",
  "#namespaces/": "src/namespaces/",
  "#modules/": "src/modules/",
}

export const readImports = (content: string) =>
  ts.preProcessFile(content, true, true).importedFiles.map((i) => i.fileName)

/** Path of the project file targeted by an import, if it is one */
export function resolveImport(from: string, specifier: string) {
  const alias = Object.entries(ALIAS_DIRECTORIES).find(([prefix]) =>
    specifier.startsWith(prefix),
  )

  if (alias) return `${alias[1]}${specifier.slice(alias[0].length)}.ts`
  if (specifier === "#config") return "src/config.ts"
  if (specifier === "#types") return "src/types.ts"
  if (specifier.startsWith(".")) {
    return path.posix
      .join(path.posix.dirname(from), specifier)
      .replace(/(\.[jt]s)?$/, ".ts")
  }

  return null
}

function packageName(specifier: string) {
  const parts = specifier.split("/")
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
}

function syntaxErrors(filepath: string, content: string) {
  const { diagnostics = [] } = ts.transpileModule(content, {
    fileName: filepath,
    reportDiagnostics: true,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
  })

  return diagnostics.map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(
      diagnostic.messageText,
      "\n",
    )
    const line = diagnostic.file?.getLineAndCharacterOfPosition(
      diagnostic.start ?? 0,
    ).line

    return line === undefined ? message : `line ${line + 1}: ${message}`
  })
}

/** Mistakes that crash at runtime but are invisible without type checking */
const API_MISTAKES: [RegExp, string][] = [
  [
    /\.notNullable\(\)/,
    "Columns have no notNullable(), they are NOT NULL unless nullable() is called",
  ],
  [
    /import\s*\{[^}]*\}\s*from\s*"#core\/(client|env)"/,
    '"#core/client" and "#core/env" have a default export only',
  ],
]

export function validateFile(
  filepath: string,
  content: string,
  previous: string,
  files: Map<string, string>,
) {
  const errors = [
    ...syntaxErrors(filepath, content),
    ...slashErrors(filepath, content),
  ]

  if (content.includes(FILL_MARKER)) {
    errors.push(`The ${FILL_MARKER} markers must be replaced by code`)
  }

  if (containsDiscordToken(content)) {
    errors.push("The file must not contain any Discord token")
  }

  if (/^export default/m.test(previous) && !/^export default/m.test(content)) {
    errors.push("The default export is missing")
  }

  for (const [pattern, message] of API_MISTAKES) {
    if (pattern.test(content)) errors.push(message)
  }

  const imports = readImports(content)
  const previousImports = readImports(previous)

  for (const specifier of previousImports) {
    if (specifier.startsWith("#core/") && !imports.includes(specifier)) {
      errors.push(`The import of "${specifier}" must be kept`)
    }
  }

  const packageJson = readPackageJson(files)
  const packages = new Set([
    ...Object.keys(packageJson.dependencies ?? {}),
    ...Object.keys(packageJson.devDependencies ?? {}),
    ...builtinModules,
  ])

  for (const specifier of imports) {
    if (previousImports.includes(specifier)) continue
    if (specifier === "#all" || specifier.startsWith("node:")) continue

    if (specifier.startsWith("#core/")) {
      if (!CORE_MODULES.includes(specifier.slice("#core/".length))) {
        errors.push(`Unknown module "${specifier}"`)
      }
      continue
    }

    const target = resolveImport(filepath, specifier)

    if (target) {
      if (!files.has(target)) {
        errors.push(`"${specifier}" does not exist in the project`)
      }
    } else if (!packages.has(packageName(specifier))) {
      errors.push(`The package "${specifier}" is not in package.json`)
    }
  }

  return errors
}
