/**
 * Pack the declarations needed to compile a bot in one file, for the deployed
 * functions which have no node_modules of the template.
 */
import { readdirSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { gzipSync } from "node:zlib"
import {
  createBaseProject,
  readPackageJson,
  toMap,
} from "@/lib/generation/project"
import {
  bundlePath,
  bundleSource,
  diskSource,
  recordSource,
  typecheck,
} from "@/lib/generation/typecheck"

const files = toMap(
  await createBaseProject({
    name: "types",
    runtime: "node",
    packageManager: "npm",
    database: "sqlite3",
  }),
)

const CORE = "../../packages/core/src"
const { bundle, recorder } = recordSource(diskSource())

// every module that a bot can import, used or not by the template
const { dependencies } = readPackageJson(files)
const modules = [
  ...Object.keys(dependencies ?? {}),
  ...readdirSync(CORE)
    .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
    .map((file) => `#core/${file.slice(0, -3)}`),
  "#all",
]

typecheck(
  new Map(files).set(
    "src/probe.ts",
    modules.map((name) => `import ${JSON.stringify(name)}`).join("\n"),
  ),
  recorder,
)

const errors = typecheck(files, bundleSource(bundle))

if (errors.length) {
  console.error(errors)
  throw new Error("The template does not compile with the bundled types")
}

const content = gzipSync(JSON.stringify(bundle))
await mkdir(path.dirname(bundlePath()), { recursive: true })
await writeFile(bundlePath(), content)
console.log(
  `${Object.keys(bundle.files).length} files, ${Math.round(content.length / 1024)} kB`,
)
