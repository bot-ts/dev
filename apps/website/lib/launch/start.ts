/**
 * Runs on the computer of the user, with Node.js, Bun or Deno and before the
 * dependencies are installed. The first line is replaced by the bot settings.
 */
export const startScript = String.raw`const bot = {}

import { spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import readline from "node:readline/promises"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const envPath = path.join(root, ".env")
const setupOnly = process.argv.includes("--setup")
const portal = "https://discord.com/developers/applications"

process.chdir(root)

const say = (...lines) => console.log(["", ...lines].join("\n"))

function stop(...lines) {
  say(...lines, "")
  process.exit(1)
}

function readEnv(key) {
  if (!fs.existsSync(envPath)) return ""
  const line = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((line) => line.startsWith(key + "="))
  return line ? line.slice(key.length + 1).trim().replace(/^"|"$/g, "") : ""
}

function writeEnv(key, value) {
  const lines = fs.existsSync(envPath)
    ? fs.readFileSync(envPath, "utf8").split(/\r?\n/)
    : []
  const line = key + '="' + value + '"'
  const index = lines.findIndex((line) => line.startsWith(key + "="))
  if (index === -1) lines.push(line)
  else lines[index] = line
  fs.writeFileSync(envPath, lines.join("\n"), { mode: 0o600 })
}

async function ask(question) {
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  prompt.on("SIGINT", () => process.exit(1))
  const answer = await prompt.question("\n" + question + " ")
  prompt.close()
  return answer.trim()
}

async function discord(token, url, init) {
  const response = await fetch("https://discord.com/api/v10" + url, {
    ...init,
    headers: {
      Authorization: "Bot " + token,
      "Content-Type": "application/json",
    },
  })
  return { status: response.status, data: await response.json() }
}

async function readApplication() {
  let token = readEnv("BOT_TOKEN")

  while (true) {
    if (!token) {
      say(
        "Your bot needs its token, the password given by Discord.",
        "  1. Open " + portal,
        "  2. Choose your application, or create one with New Application",
        "  3. Open the Bot page and click Reset Token, then Copy",
        "The token stays in the .env file of this folder. Never share it.",
      )
      token = await ask("Paste the token here and press Enter:")
      if (!token) continue
    }

    const { status, data } = await discord(token, "/applications/@me")

    if (status === 200) {
      writeEnv("BOT_TOKEN", token)
      writeEnv("BOT_ID", data.id)
      writeEnv("BOT_OWNER", data.team ? data.team.owner_user_id : data.owner.id)
      return { token, application: data }
    }

    if (status !== 401) throw new Error("Discord answered " + status)

    say("Discord refused this token. Click Reset Token to get a new one.")
    token = ""
  }
}

async function enableIntents(token, application) {
  let flags = application.flags || 0
  // an intent is allowed by its own bit, or by the one before for verified bots
  const missing = () =>
    bot.intents.filter(({ bit }) => !(flags & (3 << (bit - 1))))

  if (!missing().length) return

  await discord(token, "/applications/@me", {
    method: "PATCH",
    body: JSON.stringify({
      flags: missing().reduce((all, { bit }) => all | (1 << bit), flags),
    }),
  })

  while (true) {
    const { data } = await discord(token, "/applications/@me")
    flags = data.flags || 0
    if (!missing().length) {
      say("The intents your bot needs are enabled on Discord.")
      return
    }
    say(
      "Your bot needs a permission that only you can give:",
      "  1. Open " + portal + "/" + application.id + "/bot",
      ...missing().map(({ label }) => "  2. Turn on " + label),
      "  3. Click Save Changes",
    )
    await ask("Press Enter when it is done.")
  }
}

async function configure() {
  const { token, application } = await readApplication()
  await enableIntents(token, application)

  say("Connected to the application " + application.name + ".")

  const { data: guilds } = await discord(token, "/users/@me/guilds")
  if (Array.isArray(guilds) && !guilds.length) {
    say(
      "Your bot is not in any server yet. Open this link to invite it:",
      "https://discord.com/oauth2/authorize?client_id=" +
        application.id +
        "&scope=bot+applications.commands&permissions=" +
        bot.permissions,
    )
  }
}

function run(command) {
  return spawnSync(command, { stdio: "inherit", shell: true }).status === 0
}

function startWithDocker() {
  if (!run("docker compose version")) {
    stop(
      "This bot uses a database server, which runs in Docker.",
      "Install Docker Desktop, open it, then start this file again:",
      "https://www.docker.com/products/docker-desktop/",
    )
  }
  if (!run("docker compose up --build")) {
    stop("Docker could not start the bot. Is Docker Desktop open?")
  }
}

function startLocally() {
  say("Installing what the bot needs, this can take a few minutes…")
  if (!run(bot.install) && !fs.existsSync("node_modules")) {
    stop("The installation failed. Check your internet connection and retry.")
  }
  say(
    "Starting the bot. Keep this window open: closing it stops the bot.",
    "",
  )
  if (!run(bot.start)) stop("The bot stopped because of the error above.")
}

const [major, minor] = process.versions.node.split(".").map(Number)
if (bot.runtime === "node" && (major < 22 || (major === 22 && minor < 22))) {
  stop(
    "Your version of Node.js is too old (" + process.versions.node + ").",
    "Install the latest one: https://nodejs.org/en/download",
  )
}

try {
  await configure()
} catch (error) {
  if (!readEnv("BOT_TOKEN") || !readEnv("BOT_ID")) {
    stop("Discord cannot be reached: " + error.message)
  }
  say("Discord cannot be reached, starting with the saved settings.")
}

const usesServer = bot.database === "pg" || bot.database === "mysql2"

if (usesServer && !readEnv("DB_PASSWORD")) {
  // An empty host means that the database is the one of docker-compose.yml
  writeEnv("DB_HOST", "")
  // The MySQL image refuses "root" as user
  if (["", "root"].includes(readEnv("DB_USER") ?? "")) writeEnv("DB_USER", "bot")
  if (!readEnv("DB_DATABASE")) writeEnv("DB_DATABASE", "bot")
  writeEnv("DB_PASSWORD", randomBytes(18).toString("hex"))
}

if (setupOnly) {
  writeEnv("BOT_MODE", "production")
  say("The settings are saved. The bot is ready to start.", "")
} else if (usesServer && !readEnv("DB_HOST")) startWithDocker()
else startLocally()
`
