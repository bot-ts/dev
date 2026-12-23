import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const cli = path.join(import.meta.dirname, "../src/index.ts")
const moduleSource = path.join(
  import.meta.dirname,
  "../../modules/ai-assistant",
)

let root: string
let project: string
let tarball: string

const bot = (...args: string[]) => {
  const result = spawnSync(process.execPath, [cli, "module", ...args], {
    cwd: project,
    input: "",
    encoding: "utf8",
    timeout: 60_000,
  })

  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  }
}

const readPackageJson = () =>
  JSON.parse(fs.readFileSync(path.join(project, "package.json"), "utf8"))

beforeAll(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "bot-ts-module-test-"))
  project = path.join(root, "bot")
  fs.mkdirSync(project)
  fs.writeFileSync(
    path.join(project, "package.json"),
    JSON.stringify({ devDependencies: { "@ghom/bot.ts-cli": "*" } }),
  )
  fs.writeFileSync(
    path.join(project, "compatibility.json"),
    JSON.stringify({ components: {} }),
  )
  execFileSync(
    "npm",
    ["pack", moduleSource, "--pack-destination", root, "--ignore-scripts"],
    {
      stdio: "ignore",
    },
  )
  tarball = path.join(
    root,
    fs.readdirSync(root).find((file) => file.endsWith(".tgz")) as string,
  )
}, 60_000)

afterAll(() => {
  fs.rmSync(root, { recursive: true, force: true })
})

describe("non interactive module commands", () => {
  for (const source of ["tarball", "directory"]) {
    test(`install from a ${source}, list and remove`, () => {
      const installed = bot(
        "install",
        source === "tarball" ? tarball : moduleSource,
        "--yes",
        "--json",
      )
      const expected = { name: "ai-assistant", version: "1.0.0" }

      expect(installed.status).toBe(0)
      expect(JSON.parse(installed.stdout)).toEqual({
        installed: true,
        ...expected,
      })

      const dir = path.join(project, "src/modules/ai-assistant")

      expect(fs.existsSync(path.join(dir, "module.json"))).toBe(true)
      expect(fs.existsSync(path.join(dir, "namespaces/llm.ts"))).toBe(true)
      expect(fs.existsSync(path.join(dir, "node_modules"))).toBe(false)
      expect(fs.existsSync(path.join(dir, "src"))).toBe(false)
      expect(readPackageJson().dependencies.openai).toBeDefined()
      expect(JSON.parse(bot("list", "--json").stdout)).toEqual([
        {
          ...expected,
          packageName: "@ghom/bot.ts-module-ai-assistant",
          enabled: true,
        },
      ])

      // the dashboard runs these commands without any flag
      expect(bot("remove", "ai-assistant").status).toBe(0)
      expect(fs.existsSync(dir)).toBe(false)
      expect(readPackageJson().dependencies.openai).toBeUndefined()
      expect(
        fs.readdirSync(project).filter((file) => file.startsWith(".tmp")),
      ).toEqual([])
    })
  }

  test("remove with --json", () => {
    bot("install", tarball)
    const removed = bot("remove", "ai-assistant", "--yes", "--json")

    expect(JSON.parse(removed.stdout)).toEqual({
      removed: true,
      name: "ai-assistant",
      version: "1.0.0",
    })
  })

  test("failures set the exit code", () => {
    expect(bot("remove", "../..").status).toBe(1)
    expect(bot("remove", "unknown", "--yes").status).toBe(1)
    expect(bot("install", "--yes").status).toBe(1)
    expect(bot("install", "./nowhere-to-be-found").status).toBe(1)

    bot("install", tarball)
    const twice = bot("install", tarball, "--json")

    expect(twice.status).toBe(1)
    expect(twice.stdout).toBe("")
    expect(twice.stderr).toContain("already exists")
  })
})
