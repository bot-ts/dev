import fs from "node:fs"
import path from "node:path"
import url from "node:url"
import { Handler } from "@ghom/handler"
import discord from "discord.js"
import dotenv from "dotenv"
import ejs from "ejs"

const filename = url.fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const rootDir = (...segments) => path.join(dirname, "..", ...segments)

dotenv.config({
  path: rootDir(".env"),
  quiet: true,
})

// the elements are loaded without validating the .env file
const mode = process.env.BOT_MODE
process.env.BOT_MODE = "test"

const config = await import("../dist/config.js").then(
  (config) => config.default,
)

/**
 * Information from Discord, placeholders are used without a bot token
 */
const fetchBot = async () => {
  if (!process.env.BOT_TOKEN) {
    console.warn(
      "⚠️ No BOT_TOKEN, the avatar, invitation and guild count are placeholders",
    )

    return {
      avatar: "https://cdn.discordapp.com/embed/avatars/0.png",
      invitation: null,
      client: { guilds: { cache: { size: 0 } } },
    }
  }

  const client = new discord.Client({
    intents: ["Guilds"],
  })

  const ready = new Promise((resolve) => client.once("clientReady", resolve))

  await client.login(process.env.BOT_TOKEN)
  await ready

  const application = await client.application.fetch()
  const bot = {
    avatar: `${client.user.displayAvatarURL({ extension: "png", size: 128 })}&fit=cover&mask=circle`,
    invitation: application.botPublic
      ? client.generateInvite({
          scopes: [
            discord.OAuth2Scopes.Bot,
            discord.OAuth2Scopes.ApplicationsCommands,
          ],
          permissions: config.permissions,
        })
      : null,
    client: { guilds: { cache: { size: client.guilds.cache.size } } },
  }

  await client.destroy()

  return bot
}

const { avatar, invitation, client } = await fetchBot()

const packageJSON = JSON.parse(
  await fs.promises.readFile(rootDir("package.json"), { encoding: "utf8" }),
)
const database = ["mysql2", "sqlite3", "pg"].find(
  (name) => name in packageJSON.dependencies,
)
const configFile = await fs.promises.readFile(rootDir("src", "config.ts"), {
  encoding: "utf8",
})
const template = await fs.promises.readFile(
  rootDir("templates", "readme.ejs"),
  { encoding: "utf8" },
)
const compatibility = JSON.parse(
  await fs.promises.readFile(rootDir("compatibility.json"), {
    encoding: "utf8",
  }),
)

const runtime = process.env.RUNTIME || "bun"
const packageManager = process.env.PACKAGE_MANAGER || "bun"

const resolveCommand = (templateStr) => {
  return templateStr.replace(/{([a-z-]+)}/g, (_, tag) => {
    const comp = compatibility.components[tag]
    if (comp) {
      if ("node" in comp) {
        return comp[runtime]
      } else {
        return comp[packageManager]
      }
    }
    return `{${tag}}`
  })
}

/**
 * @param dirname {string}
 * @return {Promise<Map<any>>}
 */
const handle = async (dirname) => {
  const handler = new Handler(rootDir("dist", dirname), {
    pattern: /\.js$/i,
    loader: async (filepath) => {
      return (await import(`file://${filepath}`)).default
    },
  })

  await handler.init()

  // crop all the paths from the root directory

  const output = new Map()

  for (const [_path, value] of handler.elements) {
    output.set(
      path
        .relative(rootDir(), _path)
        .replace("dist", "src")
        .replace(/\\/g, "/")
        .replace(/\.js$/, ".ts"),
      value,
    )
  }

  return output
}

const slash = await handle("slash")
const commands = await handle("commands")
const listeners = await handle("listeners")
const namespaces = await handle("namespaces")
const tables = await handle("tables")
const cronJobs = await handle("cron")
const buttons = await handle("buttons")

const readme = ejs.compile(template)({
  avatar,
  invitation,
  database,
  configFile,
  slash,
  commands,
  listeners,
  namespaces,
  tables,
  cronJobs,
  buttons,
  packageJSON,
  client,
  runtime,
  packageManager,
  resolveCommand,
})

await fs.promises.writeFile(
  `${mode === "factory" ? "." : ""}readme.md`,
  readme,
  { encoding: "utf8" },
)

console.log("✅ Successfully generated readme.md")
process.exit(0)
