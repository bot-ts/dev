import { describe, expect, test } from "bun:test"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import {
  type AddElementOptions,
  addElement,
  type CreateProjectOptions,
  createProject,
  listElements,
  type VirtualFile,
} from "../src/api"

const templatePath = path.join(import.meta.dirname, "../../../apps/framework")

const elements: AddElementOptions[] = [
  { type: "command", name: "hello", description: 'Say "hello"' },
  { type: "slash", name: "greet", params: { withSubs: true } },
  { type: "listener", name: "welcome", params: { event: "guildMemberAdd" } },
  {
    type: "button",
    name: "buy-item",
    params: { params: { "quantity?": "number", article: "string" } },
  },
  { type: "cron", name: "report", params: { schedule: "hourly" } },
  {
    type: "table",
    name: "user",
    params: {
      columns: {
        id: { category: "primary" },
        name: { typeFn: "string", required: true },
      },
    },
  },
  { type: "namespace", name: "tools" },
]

const read = (files: VirtualFile[], filepath: string) => {
  const file = files.find((file) => file.path === filepath)
  if (!file) throw new Error(`Missing ${filepath}`)
  return file.content
}

function diagnostics(files: VirtualFile[]) {
  return files
    .filter((file) => file.path.endsWith(".ts"))
    .flatMap((file) =>
      (
        ts.transpileModule(file.content, {
          fileName: file.path,
          reportDiagnostics: true,
          compilerOptions: {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.ESNext,
          },
        }).diagnostics ?? []
      ).map(
        (d) =>
          `${file.path}: ${ts.flattenDiagnosticMessageText(d.messageText, "\n")}`,
      ),
    )
}

const scenarios: Pick<
  CreateProjectOptions,
  "runtime" | "packageManager" | "database"
>[] = [
  { runtime: "bun", packageManager: "bun", database: { client: "sqlite3" } },
  { runtime: "node", packageManager: "npm", database: { client: "pg" } },
  { runtime: "node", packageManager: "npm", database: { client: "mysql2" } },
]

for (const scenario of scenarios) {
  const client = scenario.database.client as string
  const create = () =>
    createProject({
      name: "test-bot",
      description: "A test bot",
      prefix: "!",
      template: { type: "local", path: templatePath },
      ...scenario,
    })

  describe(`${scenario.runtime} + ${client}`, () => {
    test("createProject", async () => {
      const files = await create()
      const paths = files.map((file) => file.path)
      const packageJson = JSON.parse(read(files, "package.json"))
      const env = read(files, ".env")
      const lockfile =
        scenario.packageManager === "bun" ? "bun.lock" : "package-lock.json"

      expect(packageJson.name).toBe("test-bot")
      expect(packageJson.dependencies[client]).toBe("latest")
      expect(JSON.stringify(packageJson)).not.toContain("workspace:")
      expect(packageJson.scripts.start).toContain(
        scenario.runtime === "bun" ? "bun run" : "npm run build",
      )
      expect(read(files, "src/core/database.ts")).toContain(
        `client: "${client}"`,
      )
      expect(read(files, "src/core/database.ts")).toMatch(/^import/)
      expect(env).toContain('BOT_TOKEN=""')
      expect(env).toContain('BOT_PREFIX="!"')
      expect(env).toContain(`RUNTIME="${scenario.runtime}"`)
      expect(paths).toContain(lockfile)
      expect(paths).toContain("Dockerfile")
      expect(paths).toContain(".gitignore")
      expect(paths.filter((p) => p.startsWith("lockfiles/"))).toEqual([])
      expect(paths.filter((p) => p.includes("node_modules"))).toEqual([])
      expect(paths).not.toContain("src/config.js")
      expect(read(files, "docker-compose.yml").includes("postgres:")).toBe(
        client === "pg",
      )
      expect(read(files, "docker-compose.yml").includes("mysql:")).toBe(
        client === "mysql2",
      )
      expect(read(files, "docker-compose.yml")).toContain("./data:/app/data")
      expect(read(files, "Dockerfile").includes("npm run build")).toBe(
        scenario.runtime === "node",
      )
      expect(diagnostics(files)).toEqual([])
    })

    test("addElement for every type", async () => {
      let files = await create()

      const packageJson = JSON.parse(read(files, "package.json"))
      delete packageJson.imports["#namespaces/*"]
      files = files.map((file) =>
        file.path === "package.json"
          ? { ...file, content: JSON.stringify(packageJson) }
          : file,
      )

      const created: string[] = []

      for (const element of elements) {
        const result = await addElement(files, element)
        files = result.files
        created.push(...result.created)

        for (const filepath of result.created) {
          expect(read(files, filepath)).toContain("// @botts-fill")
        }

        if (element.type === "namespace") {
          expect(result.modified).toEqual(["package.json"])
        }
      }

      expect(created).toEqual([
        "src/commands/hello.ts",
        "src/slash/greet.ts",
        "src/listeners/welcome.guildMemberAdd.ts",
        "src/buttons/buy-item.ts",
        "src/cron/report.ts",
        "src/tables/user.ts",
        "src/namespaces/tools.ts",
      ])
      expect(
        JSON.parse(read(files, "package.json")).imports["#namespaces/*"],
      ).toBeDefined()
      expect(listElements(files).map((element) => element.path)).toEqual(
        expect.arrayContaining(created),
      )
      expect(diagnostics(files)).toEqual([])
    })
  })
}

test("addElement rejects invalid input", async () => {
  const files = await createProject({
    name: "test-bot",
    runtime: "node",
    packageManager: "npm",
    database: { client: null },
    template: { type: "local", path: templatePath },
  })

  expect(addElement(files, { type: "command", name: "../x" })).rejects.toThrow()
  expect(addElement(files, { type: "table", name: "user" })).rejects.toThrow()
  expect(addElement(files, { type: "listener", name: "x" })).rejects.toThrow()
})

test("createProject replaces the workspace protocol and keeps the imports", async () => {
  const files = await createProject({
    name: "test-bot",
    runtime: "bun",
    packageManager: "bun",
    database: { client: null },
    template: { type: "local", path: templatePath },
  })

  const readPackage = (directory: string) =>
    JSON.parse(
      fs.readFileSync(
        path.join(templatePath, "../..", directory, "package.json"),
        "utf8",
      ),
    )

  const packageJson = JSON.parse(read(files, "package.json"))

  expect(JSON.stringify(packageJson)).not.toContain("workspace:")
  expect(packageJson.dependencies["@ghom/bot.ts-core"]).toBe(
    `^${readPackage("packages/core").version}`,
  )
  expect(packageJson.devDependencies["@ghom/bot.ts-cli"]).toBe(
    `^${readPackage("packages/cli").version}`,
  )
  expect(packageJson.optionalDependencies["@ghom/bot.ts-dashboard"]).toBe(
    `^${readPackage("apps/admin").version}`,
  )
  expect(packageJson.imports).toEqual(readPackage("apps/framework").imports)
  expect(packageJson.imports["#core/*"]).toBe("@ghom/bot.ts-core/*")
  expect(packageJson.imports["#all"]).toBe("@ghom/bot.ts-core")
})

test("never generates an empty description", async () => {
  const project = await createProject({
    name: "bot",
    runtime: "node",
    packageManager: "npm",
    database: { client: null },
    template: {
      type: "local",
      path: path.join(import.meta.dirname, "../../../apps/framework"),
    },
  })
  const { files } = await addElement(project, { type: "slash", name: "ping2" })
  const content = files.find((file) => file.path === "src/slash/ping2.ts")

  expect(content?.content).toContain('description: "The ping2 slash command"')
})
