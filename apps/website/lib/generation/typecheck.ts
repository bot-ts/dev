import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"
import ts from "typescript"
import { readImports } from "@/lib/generation/validate"

/** Read-only view of the monorepo, whose root is mounted on ROOT */
export interface TypeSource {
  read(file: string): string | undefined
  isFile(file: string): boolean
  isDirectory(directory: string): boolean
  realpath(file: string): string
}

export interface TypeBundle {
  files: Record<string, string>
  links: Record<string, string>
}

export interface CompileError {
  path: string
  line: number
  message: string
}

export const ROOT = "/repo"
export const PROJECT = `${ROOT}/apps/framework`
const SOURCES = `${PROJECT}/src`

export const bundlePath = () =>
  path.join(process.cwd(), "generated/types.json.gz")

/** The types read from the disk, for the build script and the development */
export function diskSource(): TypeSource {
  const root = path.join(process.cwd(), "../..")
  const toDisk = (file: string) => path.join(root, file.slice(ROOT.length))

  return {
    read: (file) => ts.sys.readFile(toDisk(file)),
    isFile: (file) => ts.sys.fileExists(toDisk(file)),
    isDirectory: (directory) => ts.sys.directoryExists(toDisk(directory)),
    realpath(file) {
      const real = ts.sys.realpath?.(toDisk(file)) ?? toDisk(file)
      return real.startsWith(`${root}/`) ? ROOT + real.slice(root.length) : file
    },
  }
}

export function bundleSource({ files, links }: TypeBundle): TypeSource {
  const directories = new Set<string>()
  const paths = [...Object.keys(files), ...Object.keys(links)]

  for (const file of paths) {
    let directory = path.posix.dirname(file)
    while (!directories.has(directory) && directory !== "/") {
      directories.add(directory)
      directory = path.posix.dirname(directory)
    }
  }

  return {
    read: (file) => files[links[file] ?? file],
    isFile: (file) => (links[file] ?? file) in files,
    isDirectory: (directory) => directories.has(directory),
    realpath: (file) => links[file] ?? file,
  }
}

/** Keep the files read through a source, to replay the same check elsewhere */
export function recordSource(source: TypeSource) {
  const bundle: TypeBundle = { files: {}, links: {} }

  const record = (file: string) => {
    const real = source.realpath(file)
    if (real !== file) bundle.links[file] = real
    bundle.files[real] ??= source.read(real) ?? ""
  }

  const recorder: TypeSource = {
    ...source,
    read(file) {
      if (source.isFile(file)) record(file)
      return source.read(file)
    },
    isFile(file) {
      const exists = source.isFile(file)
      if (exists) record(file)
      return exists
    },
  }

  return { bundle, recorder }
}

let shared: TypeSource | undefined

function defaultSource() {
  shared ??= existsSync(bundlePath())
    ? bundleSource(
        JSON.parse(gunzipSync(readFileSync(bundlePath())).toString()),
      )
    : diskSource()

  return shared
}

function compilerOptions(source: TypeSource) {
  const { config } = ts.parseConfigFileTextToJson(
    "tsconfig.json",
    source.read(`${PROJECT}/tsconfig.json`) ?? "{}",
  )
  const { options } = ts.convertCompilerOptionsFromJson(
    config.compilerOptions,
    PROJECT,
  )

  return {
    ...options,
    incremental: false,
    tsBuildInfoFile: undefined,
    noEmit: true,
    // the packages of the monorepo are outside of the sources of the bot
    rootDir: undefined,
    configFilePath: `${PROJECT}/tsconfig.json`,
  } satisfies ts.CompilerOptions
}

/** Parsed declarations, the same for every bot */
const libraries = new Map<string, ts.SourceFile>()

function createHost(files: Map<string, string>, source: TypeSource) {
  const isOwn = (file: string) => file.startsWith(`${SOURCES}/`)
  const own = (file: string) => files.get(file.slice(PROJECT.length + 1))
  const read = (file: string) => (isOwn(file) ? own(file) : source.read(file))

  const host: ts.CompilerHost = {
    getSourceFile(file, options) {
      const cached = libraries.get(file)
      if (cached) return cached

      const content = read(file)
      if (content === undefined) return undefined

      const parsed = ts.createSourceFile(file, content, options)
      if (!isOwn(file)) libraries.set(file, parsed)
      return parsed
    },
    getDefaultLibFileName: (options) =>
      `${PROJECT}/node_modules/typescript/lib/${ts.getDefaultLibFileName(options)}`,
    getCurrentDirectory: () => PROJECT,
    getCanonicalFileName: (file) => file,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    writeFile: () => {},
    readFile: read,
    fileExists: (file) =>
      isOwn(file) ? own(file) !== undefined : source.isFile(file),
    directoryExists: (directory) =>
      directory === SOURCES || isOwn(directory)
        ? [...files.keys()].some((file) =>
            `${PROJECT}/${file}`.startsWith(`${directory}/`),
          )
        : source.isDirectory(directory),
    realpath: (file) => (isOwn(file) ? file : source.realpath(file)),
  }

  return host
}

const UNKNOWN_MODULE = [2307, 7016]
const IMPLICIT_ANY = [7006, 7031]

/** Compile the sources of a bot like its own `tsc --noEmit` would */
export function typecheck(
  files: Map<string, string>,
  source: TypeSource = defaultSource(),
): CompileError[] {
  const program = ts.createProgram({
    rootNames: [...files.keys()]
      .filter((file) => /^src\/.*\.ts$/.test(file))
      .map((file) => `${PROJECT}/${file}`),
    options: compilerOptions(source),
    host: createHost(files, source),
  })

  // the types of the packages added by the model are not available here
  const isExternal = (specifier: string) => !/^[.#]/.test(specifier)
  const untyped = new Set<string>()
  const errors: (CompileError & { code: number })[] = []

  for (const file of program.getSourceFiles()) {
    if (!file.fileName.startsWith(`${SOURCES}/`)) continue

    const filepath = file.fileName.slice(PROJECT.length + 1)

    for (const diagnostic of [
      ...program.getSyntacticDiagnostics(file),
      ...program.getSemanticDiagnostics(file),
    ]) {
      const message = ts.flattenDiagnosticMessageText(
        diagnostic.messageText,
        " ",
      )

      if (UNKNOWN_MODULE.includes(diagnostic.code)) {
        const specifier = readImports(file.text).find((name) =>
          message.includes(`'${name}'`),
        )
        if (specifier && isExternal(specifier)) {
          untyped.add(filepath)
          continue
        }
      }

      errors.push({
        path: filepath,
        line:
          file.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1,
        message: message.slice(0, 600),
        code: diagnostic.code,
      })
    }
  }

  return errors
    .filter(
      ({ path, code }) => !(untyped.has(path) && IMPLICIT_ANY.includes(code)),
    )
    .map(({ path, line, message }) => ({ path, line, message }))
}
