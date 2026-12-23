import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

interface Manifest {
  name: string
  version: string
  private?: boolean
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

interface Workspace {
  dir: string
  manifest: Manifest
}

const root = path.resolve(import.meta.dir, "..")
const args = new Set(process.argv.slice(2))
const dryRun = args.has("--dry-run")
const provenance = args.has("--provenance")
const listOnly = args.has("--list")

const workspaceDirs = ["packages", "packages/modules", "apps"].flatMap((base) =>
  fs
    .readdirSync(path.join(root, base), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(base, entry.name))
    .filter((dir) => fs.existsSync(path.join(root, dir, "package.json"))),
)

const workspaces: Workspace[] = workspaceDirs
  .map((dir) => ({
    dir,
    manifest: JSON.parse(
      fs.readFileSync(path.join(root, dir, "package.json"), "utf8"),
    ) as Manifest,
  }))
  .filter(({ manifest }) => !manifest.private)

const byName = new Map(workspaces.map((ws) => [ws.manifest.name, ws]))

const internalDependencies = (ws: Workspace) =>
  [
    ws.manifest.dependencies,
    ws.manifest.devDependencies,
    ws.manifest.optionalDependencies,
    ws.manifest.peerDependencies,
  ]
    .flatMap((deps) => Object.keys(deps ?? {}))
    .filter((name) => byName.has(name) && name !== ws.manifest.name)

const ordered: Workspace[] = []
const visiting = new Set<string>()

const visit = (ws: Workspace) => {
  if (ordered.includes(ws)) return
  if (visiting.has(ws.manifest.name))
    throw new Error(`Dependency cycle through ${ws.manifest.name}`)
  visiting.add(ws.manifest.name)
  for (const name of internalDependencies(ws)) {
    const dependency = byName.get(name)
    if (dependency) visit(dependency)
  }
  visiting.delete(ws.manifest.name)
  ordered.push(ws)
}

for (const ws of workspaces) visit(ws)

const normalizeVersion = (version: string) => version.replace(/^v/, "")

const isPublished = (name: string, version: string) => {
  try {
    const output = execFileSync(
      "npm",
      ["view", `${name}@${normalizeVersion(version)}`, "version", "--json"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim()
    return output.length > 0
  } catch {
    return false
  }
}

const run = (command: string, commandArgs: string[], cwd = root) => {
  console.log(`$ ${command} ${commandArgs.join(" ")}`)
  execFileSync(command, commandArgs, { cwd, stdio: "inherit" })
}

const pending = ordered.filter(
  ({ manifest }) => !isPublished(manifest.name, manifest.version),
)

console.log(
  pending.length
    ? `To publish, in order:\n${pending
        .map(
          ({ manifest, dir }) =>
            `  - ${manifest.name}@${normalizeVersion(manifest.version)} (${dir})`,
        )
        .join("\n")}`
    : "Every public package is already published.",
)

if (listOnly || pending.length === 0) process.exit(0)

run("bunx", [
  "turbo",
  "build",
  ...pending.flatMap(({ manifest }) => ["--filter", manifest.name]),
])

const packDir = fs.mkdtempSync(path.join(os.tmpdir(), "botts-release-"))

try {
  for (const ws of pending) {
    const before = new Set(fs.readdirSync(packDir))
    run(
      "bun",
      ["pm", "pack", "--destination", packDir, "--ignore-scripts"],
      path.join(root, ws.dir),
    )
    const tarball = fs
      .readdirSync(packDir)
      .find((file) => file.endsWith(".tgz") && !before.has(file))
    if (!tarball) throw new Error(`No tarball produced for ${ws.manifest.name}`)

    const publishArgs = [
      "publish",
      path.join(packDir, tarball),
      "--access",
      "public",
      "--tag",
      "latest",
    ]
    if (provenance) publishArgs.push("--provenance")
    if (dryRun) publishArgs.push("--dry-run")
    run("npm", publishArgs)
  }
} finally {
  fs.rmSync(packDir, { recursive: true, force: true })
}
