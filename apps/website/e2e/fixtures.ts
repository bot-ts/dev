import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import {
  type BrowserContext,
  test as base,
  expect,
  type Page,
} from "@playwright/test"
import { encrypt } from "@/lib/encryption"
import type { Prisma } from "@/lib/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { APP_URL, appEnv, SERVICES_URL } from "./support/env"
import { encodeIdentity, type Identity } from "./support/identity"

export { APP_URL, expect, prisma }

const DAY = 86_400_000

export const projectFiles = (database = "sqlite3") => [
  {
    path: "package.json",
    content: JSON.stringify({ dependencies: { [database]: "latest" } }),
  },
  {
    path: "src/config.ts",
    content: `export const config = new Config({
  permissions: ["SendMessages"],
  client: { intents: ["Guilds", "GuildMembers", "MessageContent"] },
})
`,
  },
  {
    path: "src/slash/poll.ts",
    content: `export default new SlashCommand({
  name: "poll",
  description: "Create a poll",
})
`,
  },
  { path: "README.md", content: "# poll-bot\n" },
]

/** Unlike projectFiles, a complete bot: the generator can modify it */
export const generatedFiles = (): { path: string; content: string }[] =>
  JSON.parse(readFileSync(process.env.E2E_PROJECT ?? "", "utf8"))

/** A field filled before the hydration gets its default value back */
export const hydrated = (page: Page) =>
  page.waitForFunction(
    () =>
      document.readyState === "complete" &&
      [...document.querySelectorAll("form")].every((form) =>
        Object.keys(form).some((key) => key.startsWith("__reactProps")),
      ),
  )

export const newIdentity = (name = "ada"): Identity => {
  const id = String(Math.floor(Math.random() * 1e15))
  return { id, name: `${name}-${id}`, email: `${name}-${id}@example.com` }
}

/** A user with its data, isolated from the ones of the other tests */
export class Account {
  constructor(
    readonly id: string,
    readonly name: string,
  ) {}

  static async create(name = "Ada") {
    const user = await prisma.user.create({ data: { name } })
    return new Account(user.id, name)
  }

  async signIn(context: BrowserContext) {
    const sessionToken = randomUUID()
    await prisma.session.create({
      data: {
        sessionToken,
        userId: this.id,
        expires: new Date(Date.now() + DAY),
      },
    })
    await context.addCookies([
      { name: "authjs.session-token", value: sessionToken, url: APP_URL },
    ])
  }

  bot(
    data: Partial<Prisma.BotUncheckedCreateInput> = {},
    files = projectFiles(data.database ?? undefined),
  ) {
    return prisma.bot.create({
      data: {
        name: "poll-bot",
        description: "Creates polls",
        prefix: "!",
        database: "sqlite3",
        ...data,
        userId: this.id,
        files: { create: files },
      },
    })
  }

  job(data: Partial<Prisma.JobUncheckedCreateInput> = {}) {
    return prisma.job.create({
      data: {
        type: "create",
        status: "failed",
        billing: "payment",
        prompt: "A bot counting coins",
        options: { runtime: "node", packageManager: "npm", database: "auto" },
        ...data,
        userId: this.id,
      },
    })
  }

  subscribe(data: Partial<Prisma.SubscriptionUncheckedCreateInput> = {}) {
    const start = new Date(Date.now() - DAY)
    return prisma.subscription.create({
      data: {
        status: "active",
        stripeSubscriptionId: `sub_${randomUUID()}`,
        currentPeriodStart: start,
        currentPeriodEnd: new Date(Date.now() + 29 * DAY),
        lastEventAt: start,
        ...data,
        userId: this.id,
      },
    })
  }

  async link(
    provider: "discord" | "github",
    identity: Identity = newIdentity(),
  ) {
    await prisma.account.create({
      data: {
        userId: this.id,
        type: "oauth",
        provider,
        providerAccountId: identity.id,
        // as after the authorization of the first push
        access_token:
          provider === "github"
            ? encrypt(encodeIdentity(identity), appEnv().AUTH_SECRET)
            : undefined,
      },
    })
    return identity
  }
}

export const test = base.extend<{ account: Account }>({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page)
    page.goto = async (...args) => {
      const response = await goto(...args)
      await hydrated(page)
      return response
    }
    await use(page)
  },
  // the user of the test, already signed in
  account: async ({ context }, use) => {
    const account = await Account.create()
    await account.signIn(context)
    await use(account)
  },
})

export async function control<T = Record<string, never>>(
  path: string,
  body?: unknown,
) {
  const response = await fetch(`${SERVICES_URL}/control${path}`, {
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
  })
  return (await response.json()) as T
}

/** Same origin JSON request of the signed in user */
export const postApi = (page: Page, url: string, data: unknown = {}) =>
  page.request.post(url, { data, headers: { Origin: APP_URL } })

export const createBody = (options: Record<string, unknown> = {}) => ({
  type: "create",
  prompt: "A bot counting coins",
  runtime: "node",
  packageManager: "npm",
  database: "auto",
  ...options,
})

/** Consent pages of the providers, which only the browser visits */
export async function mockProviders(context: BrowserContext, who: Identity) {
  const consent = (issuer?: string) => (url: URL) => {
    const link = (params: Record<string, string>) => {
      const callback = new URL(url.searchParams.get("redirect_uri") ?? "")
      const state = url.searchParams.get("state")
      if (state) callback.searchParams.set("state", state)
      if (issuer) callback.searchParams.set("iss", issuer)
      for (const [key, value] of Object.entries(params)) {
        callback.searchParams.set(key, value)
      }
      return callback.href.replaceAll("&", "&amp;")
    }

    return `<!doctype html><h1>Consent</h1>
<a href="${link({ code: encodeIdentity({ ...who, scope: url.searchParams.get("scope") ?? "" }) })}">Authorize</a>
<a href="${link({ error: "access_denied" })}">Refuse</a>`
  }

  for (const [pattern, page] of [
    ["https://discord.com/**", consent("https://discord.com")],
    ["https://github.com/login/oauth/**", consent()],
  ] as const) {
    await context.route(pattern, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: page(new URL(route.request().url())),
      }),
    )
  }
}

export async function subscribeToPro(page: Page) {
  await page.getByRole("checkbox", { name: /I ask for Pro/ }).check()
  await page.getByRole("button", { name: "Subscribe to Pro" }).click()
}

/** From the page of the job to Stripe */
export async function payJob(page: Page) {
  await expect(page).toHaveURL(/\/app\/jobs\//)
  await page.getByRole("checkbox", { name: /right of withdrawal/ }).check()
  await page.getByRole("button", { name: "Pay 1 €" }).click()
  await page.waitForURL(`${SERVICES_URL}/checkout/**`)
}
