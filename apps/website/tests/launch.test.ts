import { afterAll, beforeAll, expect, test } from "bun:test"
import { spawn } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import JSZip from "jszip"
import { slashErrors } from "@/lib/generation/slash"
import { inviteUrl, launchInfo } from "@/lib/launch/info"
import { launchKit } from "@/lib/launch/kit"
import { zipProject } from "@/lib/zip"

const project = [
  {
    path: "src/config.ts",
    content: `permissions: ["SendMessages", "ManageRoles"],
client: { intents: ["Guilds", "GuildMembers", "MessageContent"] }`,
  },
  { path: "package.json", content: '{"dependencies":{"sqlite3":"latest"}}' },
  {
    path: "src/slash/poll.ts",
    content: `export default new SlashCommand({
  name: "poll",
  description: "Create a poll",
})`,
  },
  { path: "src/slash/help.native.ts", content: '  name: "help",' },
]
const bot = { name: "my-bot", runtime: "node", packageManager: "npm" }

let directory: string

beforeAll(() => {
  directory = mkdtempSync(path.join(tmpdir(), "launch-"))
})
afterAll(() => rmSync(directory, { recursive: true, force: true }))

test("reads what the user has to know from the files", () => {
  const info = launchInfo(project)

  expect(info.permissions).toBe(String(2 ** 11 + 2 ** 28))
  expect(info.intents.map(({ label }) => label)).toEqual([
    "Server Members Intent",
    "Message Content Intent",
  ])
  expect(info.database).toBe("sqlite3")
  expect(info.commands).toEqual([
    { name: "poll", description: "Create a poll", slash: true },
  ])
  expect(launchInfo([]).permissions).toBe("8")
  expect(inviteUrl("123", "8")).toContain("client_id=123")
})

test("the zip holds the launchers, start.sh being executable", async () => {
  const zip = await JSZip.loadAsync(
    await zipProject("my-bot", [...project, ...launchKit(bot, project)]),
  )

  expect(Number(zip.files["my-bot/start.sh"].unixPermissions) & 0o777).toBe(
    0o755,
  )
  expect(await zip.files["my-bot/start.bat"].async("string")).toContain(
    "node launch\\start.mjs",
  )
})

/** Runs the launcher in front of a fake Discord */
async function setup(
  name: string,
  env: string,
  answers: string[],
  files = project,
) {
  const root = path.join(directory, name)
  mkdirSync(path.join(root, "launch"), { recursive: true })
  for (const file of launchKit(bot, files)) {
    writeFileSync(path.join(root, file.path), file.content)
  }
  writeFileSync(path.join(root, ".env"), env)

  const fake = path.join(root, "fake.mjs")
  writeFileSync(
    fake,
    `let flags = 0
globalThis.fetch = async (url, init) => {
  const ok = init.headers.Authorization === "Bot good"
  if (init.method === "PATCH") flags = JSON.parse(init.body).flags
  const data = url.endsWith("guilds")
    ? []
    : { id: "42", name: "App", owner: { id: "7" }, flags }
  return { status: ok ? 200 : 401, json: async () => data }
}`,
  )

  const child = spawn(
    "node",
    ["--import", fake, "launch/start.mjs", "--setup"],
    { cwd: root },
  )
  let output = ""
  child.stdout.on("data", (chunk) => {
    output += chunk
    if (String(chunk).includes("Paste the token")) {
      child.stdin.write(`${answers.shift()}\n`)
    }
  })
  child.stderr.on("data", (chunk) => {
    output += chunk
  })
  const code = await new Promise((resolve) => child.on("close", resolve))

  return { code, output, env: readFileSync(path.join(root, ".env"), "utf8") }
}

test("the launcher asks again for a refused token and fills the .env", async () => {
  const { code, output, env } = await setup(
    "ask",
    'BOT_TOKEN=""\nBOT_PREFIX="!"\nBOT_ID=""\nBOT_MODE="development"',
    ["bad", "good"],
  )

  expect(output).toContain("Discord refused this token")
  expect(output).toContain("The intents your bot needs are enabled")
  expect(output).toContain("client_id=42")
  expect(env).toBe(
    'BOT_TOKEN="good"\nBOT_PREFIX="!"\nBOT_ID="42"\nBOT_MODE="production"\nBOT_OWNER="7"',
  )
  expect(code).toBe(0)
})

test("the launcher asks nothing when the token is already there", async () => {
  const { code, output } = await setup("ready", "BOT_TOKEN=good\r\n", [])

  expect(output).not.toContain("Paste the token")
  expect(code).toBe(0)
})

test("the launcher prepares the database of docker-compose.yml", async () => {
  const { env } = await setup(
    "mysql",
    'BOT_TOKEN="good"\nDB_HOST="127.0.0.1"\nDB_USER="root"\nDB_PASSWORD=""\nDB_DATABASE=""',
    [],
    [{ path: "package.json", content: '{"dependencies":{"mysql2":"latest"}}' }],
  )

  expect(env).toContain('DB_HOST=""')
  expect(env).toContain('DB_USER="bot"')
  expect(env).toContain('DB_DATABASE="bot"')
  expect(env).toMatch(/DB_PASSWORD="[0-9a-f]{36}"/)
})

test("finds the slash commands that Discord would refuse", () => {
  const check = (options: string) =>
    slashErrors(
      "src/slash/x.ts",
      `export default new SlashCommand({
  build: (builder) => builder.addSubcommand((sub) => sub.setName("a").setDescription("b")${options}),
  run() { embed.setDescription("${"x".repeat(200)}") },
})`,
    )
  const required =
    '.addStringOption((o) => o.setName("duration").setDescription("d").setRequired(true))'
  const optional =
    '.addStringOption((o) => o.setName("choice").setDescription("d"))'

  expect(check(required + optional)).toEqual([])
  expect(check(optional + required)).toEqual([
    'The required option "duration" must be added before the optional option "choice"',
  ])
  expect(check(optional.replace("choice", "My choice"))).toHaveLength(1)
  expect(check(optional.replace('"d"', `"${"d".repeat(101)}"`))).toHaveLength(1)
})
