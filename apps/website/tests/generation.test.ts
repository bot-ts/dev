import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import ts from "typescript"
import { createFakeClient, element, fakePlan } from "@/lib/ai/fake"
import { findImportError } from "@/lib/files"
import { formatFile } from "@/lib/generation/format"
import { generateBot, modifyBot } from "@/lib/generation/pipeline"
import { createBaseProject, importFiles, toMap } from "@/lib/generation/project"
import { typecheck } from "@/lib/generation/typecheck"
import { validateFile } from "@/lib/generation/validate"
import { createJob } from "@/lib/jobs/create"
import { claimJob, retryJob, runJob } from "@/lib/jobs/run"
import { jobView } from "@/lib/jobs/view"
import { createTestDatabase, createUser, subscribe } from "./db"

const options = {
  runtime: "node" as const,
  packageManager: "npm" as const,
  database: "auto" as const,
}

function transpileErrors(files: { path: string; content: string }[]) {
  return files
    .filter((file) => /^src\/.*\.ts$/.test(file.path))
    .flatMap((file) =>
      (
        ts.transpileModule(file.content, {
          fileName: file.path,
          reportDiagnostics: true,
          compilerOptions: { module: ts.ModuleKind.ESNext },
        }).diagnostics ?? []
      ).map(
        (diagnostic) =>
          `${file.path}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`,
      ),
    )
}

test("generates a bot with the planned elements", async () => {
  const steps: string[] = []
  const bot = await generateBot(
    { prompt: "a coin bot", options },
    {
      ai: createFakeClient(),
      onProgress: (progress) => steps.push(progress.step),
    },
  )
  const files = toMap(bot.files)

  expect(bot.warnings).toEqual([])
  expect(bot.database).toBe("sqlite3")
  for (const path of [
    "src/tables/wallet.ts",
    "src/buttons/claim.ts",
    "src/slash/balance.ts",
    "src/commands/daily.ts",
    "src/listeners/welcome.guildMemberAdd.ts",
    "src/cron/report.ts",
  ]) {
    expect(files.has(path)).toBe(true)
  }
  expect(
    bot.files.filter(
      (f) => f.path.startsWith("src/") && f.content.includes("@botts-fill"),
    ),
  ).toEqual([])
  expect(transpileErrors(bot.files)).toEqual([])
  expect(JSON.parse(files.get("package.json") ?? "").dependencies.sqlite3).toBe(
    "latest",
  )
  expect(files.get("package.json")).not.toContain("workspace:")
  expect(files.get(".env")).toContain('BOT_PREFIX="!"')
  expect(steps.at(0)).toBe("planning")
  expect(steps).toContain("filling")
  expect(steps.at(-1)).toBe("validating")
})

test("skips names taken by native elements and invalid tables", async () => {
  const bot = await generateBot(
    {
      prompt: "x",
      options: { ...options, runtime: "bun", packageManager: "bun" },
    },
    {
      ai: createFakeClient({
        plan: {
          ...fakePlan,
          database: null,
          elements: [
            element({ type: "slash", name: "ping" }),
            element({ type: "slash", name: "Say Hello!" }),
            element({ type: "listener", name: "x", event: "nope" }),
          ],
        },
      }),
    },
  )

  expect(toMap(bot.files).has("src/slash/say-hello.ts")).toBe(true)
  expect(bot.warnings).toHaveLength(2)
})

test("repairs a broken file once, and keeps the skeleton otherwise", async () => {
  let calls = 0
  const plan = {
    ...fakePlan,
    elements: [
      element({ type: "command", name: "repaired" }),
      element({ type: "command", name: "broken" }),
    ],
  }
  const bot = await generateBot(
    { prompt: "x", options },
    {
      ai: createFakeClient({
        plan,
        fill: (path, skeleton) => {
          const good = skeleton.replace("// @botts-fill", "// ok")
          if (path.includes("broken")) return `${good}\n}}}`
          return ++calls === 1 ? 'import x from "left-pad"' : good
        },
      }),
    },
  )
  const files = toMap(bot.files)

  expect(files.get("src/commands/repaired.ts")).toContain("// ok")
  expect(files.get("src/commands/broken.ts")).toContain("@botts-fill")
  expect(bot.warnings).toHaveLength(1)
})

test("formats the written files in the style of the template", async () => {
  const bot = await generateBot(
    { prompt: "x", options },
    {
      ai: createFakeClient({
        plan: {
          ...fakePlan,
          elements: [element({ type: "command", name: "messy" })],
        },
        fill: (_path, skeleton) =>
          skeleton.replace(
            "// @botts-fill",
            "const    words = ['a','b'];\n\t\t\tawait message.channel.send(words.join(' '));",
          ),
      }),
    },
  )
  const content = toMap(bot.files).get("src/commands/messy.ts")

  expect(content).toContain('    const words = ["a", "b"]\n')
  expect(content).toContain('    await message.channel.send(words.join(" "))\n')
  expect(content).not.toContain("\t")

  const files = toMap(bot.files)

  expect(files.get("package.json")).toEndWith("}\n")
  expect(files.get("src/core/database.ts")).not.toContain("\n\n\n")
  expect(files.get("src/core/database.ts")).not.toMatch(/\{\n\n/)
})

test("modifies a bot and reports the changed and deleted files", async () => {
  const bot = await generateBot(
    { prompt: "x", options },
    {
      ai: createFakeClient(),
    },
  )
  const result = await modifyBot(
    { prompt: "add a leaderboard", files: bot.files, options },
    {
      ai: createFakeClient({
        changes: {
          isForbidden: false,
          summary: "ok",
          add: [element({ type: "namespace", name: "rank" })],
          edit: [
            { path: "src/slash/balance.ts", intent: "reply", uses: [] },
            { path: "src/core/database.ts", intent: "hack", uses: [] },
            { path: "../../etc/passwd", intent: "hack", uses: [] },
          ],
          delete: ["src/cron/report.ts", "src/slash/ping.native.ts"],
          dependencies: [{ name: "ms", version: "^2.1.3" }],
        },
        fill: (path, skeleton) =>
          path.includes("balance")
            ? `${skeleton}\n// edited`
            : skeleton.replace("// @botts-fill", "// ok"),
      }),
    },
  )

  expect(result.changed.map((file) => file.path).sort()).toEqual([
    "package.json",
    "src/namespaces/rank.ts",
    "src/slash/balance.ts",
  ])
  expect(result.deleted).toEqual(["src/cron/report.ts"])
  expect(result.warnings).toHaveLength(2)
})

test("imports the sources of a local bot", async () => {
  const incoming = [
    { path: "src/commands/mine.ts", content: "export default 1" },
    {
      path: "package.json",
      content: '{"name":"mine","dependencies":{"sqlite3":"latest"}}',
    },
  ]
  const files = toMap(
    await importFiles([], incoming, {
      name: "Mine",
      runtime: "bun",
      packageManager: "bun",
    }),
  )

  expect(files.get("src/commands/mine.ts")).toBe("export default 1")
  expect(files.has("templates/command.ejs")).toBe(true)
  expect(files.has("src/slash/ping.native.ts")).toBe(false)
  expect(files.get("src/core/database.ts")).toContain('"sqlite3"')
  expect(files.get("package.json")).toBe(incoming[1].content)
})

test("the elements are rendered with the templates of the site", async () => {
  const base = await createBaseProject({
    ...options,
    name: "bot",
    database: null,
  })
  const own = "<% globalThis.rendered = true %>"
  const files = base.map((file) =>
    file.path === "templates/slash.ejs" ? { ...file, content: own } : file,
  )
  const result = await modifyBot(
    { prompt: "Add a leaderboard", files, options },
    { ai: createFakeClient() },
  )

  expect("rendered" in globalThis).toBe(false)
  expect(result.changed.map((file) => file.path)).toEqual([
    "src/slash/leaderboard.ts",
  ])
  expect(
    result.files.find((file) => file.path === "templates/slash.ejs")?.content,
  ).toBe(own)
})

test("a forbidden request writes nothing", async () => {
  const plan = { ...fakePlan, isForbidden: true }
  expect(
    generateBot({ prompt: "x", options }, { ai: createFakeClient({ plan }) }),
  ).rejects.toThrow("breaks the rules")
})

test("refuses dangerous imports", () => {
  const error = (path: string, content = "") =>
    findImportError([{ path, content }])

  for (const path of [
    "../a",
    "/etc/passwd",
    "src//a",
    "src\\a",
    ".env",
    "src/.env.local",
    "node_modules/a/index.js",
    ".botts/saas.json",
    "data/sqlite3.db",
  ]) {
    expect(error(path)).not.toBeNull()
  }

  expect(error("src/data/a.ts")).toBeNull()
  expect(
    error("src/a.ts", `"M${"a".repeat(25)}.bbbbbb.${"c".repeat(38)}"`),
  ).toContain("token")
  expect(error("src/a.ts", "a".repeat(2 * 1024 * 1024 + 1))).toContain("2 MB")
})

describe("jobs", () => {
  let database: Awaited<ReturnType<typeof createTestDatabase>>
  let userId: string

  beforeAll(async () => {
    database = await createTestDatabase()
    userId = (await createUser(database.db)).id
    await subscribe(database.db, userId)
  })
  afterAll(() => database.close())

  const dependencies = {
    createCheckout: async (job: { id: string }) => ({
      sessionId: job.id,
      url: "https://stripe.test",
    }),
  }

  test("creation then modification are stored as revisions", async () => {
    const { db } = database
    const { job } = await createJob(
      db,
      { userId, type: "create", prompt: "a coin bot", options },
      dependencies,
    )
    const ai = createFakeClient()

    await Promise.all([runJob(db, job.id, ai), runJob(db, job.id, ai)])

    const done = await db.job.findUniqueOrThrow({ where: { id: job.id } })
    expect(done.status).toBe("done")
    expect(done.inputTokens).toBe(700)
    expect(done.outputTokens).toBe(350)
    const botId = done.botId as string
    expect(await db.botRevision.count({ where: { botId } })).toBe(1)

    const modification = await createJob(
      db,
      { userId, type: "modify", botId, prompt: "add a leaderboard" },
      dependencies,
    )

    await expect(
      createJob(
        db,
        { userId, type: "modify", botId, prompt: "again" },
        dependencies,
      ),
    ).rejects.toThrow("already in progress")

    await runJob(db, modification.job.id, ai)

    const view = jobView(
      await db.job.findUniqueOrThrow({ where: { id: modification.job.id } }),
    )
    expect(view.status).toBe("done")
    expect(view.result?.files?.map((file) => file.path)).toEqual([
      "src/slash/leaderboard.ts",
    ])
    expect(view.result?.deleted).toEqual([])
    expect(await db.botRevision.count({ where: { botId } })).toBe(2)
  })

  test("only one job of a bot runs at a time", async () => {
    const { db } = database
    const bot = await db.bot.create({ data: { userId, name: "b" } })
    const [first, second] = await Promise.all(
      [1, 2].map(() =>
        db.job.create({
          data: {
            userId,
            botId: bot.id,
            type: "modify",
            status: "queued",
            billing: "payment",
            prompt: "x",
          },
        }),
      ),
    )

    expect(await claimJob(db, first.id)).not.toBeNull()
    expect(await claimJob(db, second.id)).toBeNull()
  })

  test("a failed paid job can be retried", async () => {
    const { db } = database
    const job = await db.job.create({
      data: {
        userId,
        type: "create",
        status: "queued",
        billing: "payment",
        paidAt: new Date(),
        prompt: "x",
        options,
      },
    })

    await runJob(db, job.id, {
      structured: async () => {
        throw new TypeError("secret internals")
      },
    })

    const failed = await db.job.findUniqueOrThrow({ where: { id: job.id } })
    expect(failed.status).toBe("failed")
    expect(failed.error).toBe("The generation failed, please try again")
    const retry = (isRefunded = false) =>
      retryJob(db, userId, job.id, async () => isRefunded)
    const fail = () =>
      db.job.update({ where: { id: job.id }, data: { status: "failed" } })

    for (let retries = 0; retries < 3; retries++) {
      expect(await retry()).toBe(true)
      expect(await retry()).toBe(false)
      await fail()
    }
    expect(await retry()).toBe(false)

    await db.job.update({
      where: { id: job.id },
      data: { retries: 0, stripeSessionId: "cs_refunded" },
    })
    expect(await retry(true)).toBe(false)
    expect(await retry()).toBe(false)
  })

  test("a request made to waste tokens is stopped", async () => {
    const { db } = database
    const { id: userId } = await createUser(db)
    const job = await db.job.create({
      data: {
        userId,
        type: "create",
        status: "queued",
        billing: "payment",
        prompt: "x",
        options,
      },
    })
    const fake = createFakeClient()
    let calls = 0
    await runJob(db, job.id, {
      structured(request) {
        calls++
        return fake.structured({
          ...request,
          onUsage: (usage) =>
            request.onUsage?.({ ...usage, inputTokens: 1_600_000 }),
        })
      },
    })

    const failed = await db.job.findUniqueOrThrow({ where: { id: job.id } })
    expect(failed.error).toBe(
      "This request is too large, split it into several",
    )
    expect(calls).toBeLessThan(6)
  })
})

test("rejects the API mistakes that would crash the bot", () => {
  const files = new Map([["package.json", "{}"]])
  const check = (content: string) =>
    validateFile("src/namespaces/x.ts", content, "", files)

  expect(check("export const a = col.string().notNullable()")).toHaveLength(1)
  expect(check('import { client } from "#core/client"\nclient')).toHaveLength(1)
  expect(check('import client from "#core/client"\nclient')).toEqual([])
  expect(check('import { Logger } from "#core/logger"\nLogger')).toEqual([])
})

/** Several real compilations: the default 5 s is too short on the CI */
const COMPILE_TIMEOUT = 30_000

describe("compilation of the generated bot", () => {
  const plan = {
    ...fakePlan,
    elements: [
      element({ type: "button", name: "open" }),
      element({ type: "slash", name: "panel", uses: ["src/buttons/open.ts"] }),
    ],
  }
  const broken = (skeleton: string) =>
    `import openButton from "#buttons/open"\n${skeleton.replaceAll("// @botts-fill", "console.log(openButton.create({}))")}`

  test(
    "the model fixes the type errors",
    async () => {
      const errors: string[] = []
      const bot = await generateBot(
        { prompt: "a panel", options },
        {
          ai: createFakeClient({
            plan,
            fill(path, skeleton, prompt) {
              const found = /<errors>\n([\s\S]*?)\n<\/errors>/.exec(prompt)
              if (found) {
                errors.push(found[1])
                return skeleton.replaceAll("create({})", "create()")
              }
              return path === "src/slash/panel.ts"
                ? broken(skeleton)
                : skeleton.replaceAll("// @botts-fill", "// done")
            },
          }),
        },
      )

      expect(errors).toHaveLength(1)
      expect(errors[0]).toContain("not assignable to parameter of type 'null'")
      expect(bot.warnings).toEqual([])
      expect(toMap(bot.files).get("src/slash/panel.ts")).toContain("create()")
    },
    COMPILE_TIMEOUT,
  )

  test(
    "the errors left are reported with a bounded number of tries",
    async () => {
      let calls = 0
      const bot = await generateBot(
        { prompt: "a panel", options },
        {
          ai: createFakeClient({
            plan,
            fill(path, skeleton, prompt) {
              if (prompt.includes("<errors>")) {
                calls++
                return skeleton
              }
              return path === "src/slash/panel.ts"
                ? broken(skeleton)
                : skeleton.replaceAll("// @botts-fill", "// done")
            },
          }),
        },
      )

      expect(calls).toBe(1)
      expect(bot.warnings).toHaveLength(1)
      expect(bot.warnings[0]).toStartWith("src/slash/panel.ts does not compile")
    },
    COMPILE_TIMEOUT,
  )

  test(
    "a modification ignores the errors which were already there",
    async () => {
      const { files } = await generateBot(
        { prompt: "a coin bot", options },
        { ai: createFakeClient() },
      )
      let repairs = 0
      const result = await modifyBot(
        {
          prompt: "add a leaderboard",
          options,
          files: [
            ...files,
            {
              path: "src/namespaces/old.ts",
              content: 'export const count: number = "1"\n',
            },
          ],
        },
        {
          ai: createFakeClient({
            fill(_path, skeleton, prompt) {
              if (prompt.includes("<errors>")) repairs++
              return skeleton.replaceAll("// @botts-fill", "// done")
            },
          }),
        },
      )

      expect(repairs).toBe(0)
      expect(result.warnings).toEqual([])
    },
    COMPILE_TIMEOUT,
  )

  test("the packages added by the model are not reported", () => {
    const files = new Map([
      [
        "src/namespaces/http.ts",
        'import axios from "axios"\nexport const get = () => axios.get("/").then((response) => response.data)\n',
      ],
    ])

    expect(typecheck(files).filter((e) => e.path.includes("http"))).toEqual([])
  })
})

test("sorts the imports like the template asks", () => {
  expect(
    formatFile(
      "src/namespaces/a.ts",
      'import { TextChannel, Guild, ChannelType } from "discord.js"\nimport client from "#core/client"\nexport const find = (guild: Guild) => [client, guild, TextChannel]',
    ),
  ).toBe(
    'import { type Guild, TextChannel } from "discord.js"\nimport client from "#core/client"\nexport const find = (guild: Guild) => [client, guild, TextChannel]\n',
  )
})
