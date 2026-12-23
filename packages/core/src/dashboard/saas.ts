import fs from "node:fs"
import path from "node:path"
import { randomToken } from "./auth.js"
import { HttpError, Reply, type Route } from "./http.js"
import { createChallenge, createVerifier } from "./pkce.js"
import {
  applyFiles,
  readProjectFile,
  snapshotProject,
  type VirtualFile,
} from "./project.js"

interface Link {
  accessToken: string
  refreshToken: string
  expiresAt: number
  botId: string
  url: string
  account?: { name: string }
}

interface TokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
  bot_id?: string
  account?: { name: string }
}

interface Status {
  linked: boolean
  botId?: string
  account?: { name: string }
  quota?: unknown
}

interface Job {
  status: string
  error?: string
  result?: {
    files: VirtualFile[]
    deleted: string[]
    original?: VirtualFile[]
  }
}

export interface SaasOptions {
  url: string
  root: string
  /** address of the local dashboard */
  origin: () => string
}

const STATE_DURATION = 10 * 60_000
const STATUS_TTL = 30_000
// the only hosts the SaaS accepts in a redirect URI
const LINKABLE_HOSTS = ["127.0.0.1", "localhost"]
const UNLINKABLE =
  "Linking to bot.ts cloud only works from a local dashboard: open it on 127.0.0.1 or localhost, on the machine running the bot. Once linked, the link is kept."

const hostname = (host: string) => host.replace(/:\d+$/, "")

class LinkRefused extends HttpError {}

export function createSaasRoutes({ url, root, origin }: SaasOptions): Route[] {
  const saasUrl = url.replace(/\/+$/, "")
  const storage = path.join(root, ".botts", "saas.json")
  const states = new Map<string, { verifier: string; expiresAt: number }>()
  const redirectURI = () => `${origin()}/api/saas/callback`

  function readLink(): Link | null {
    try {
      const link: Link = JSON.parse(fs.readFileSync(storage, "utf-8"))

      // the tokens are never sent to another SaaS than the one which issued them
      return link.url === saasUrl ? link : null
    } catch {
      return null
    }
  }

  let cached: { status: Status; expiresAt: number } | undefined

  function writeLink(link: Link) {
    fs.mkdirSync(path.dirname(storage), { recursive: true, mode: 0o700 })
    fs.writeFileSync(storage, JSON.stringify(link, null, 2), { mode: 0o600 })
    fs.chmodSync(storage, 0o600)
  }

  async function call(pathname: string, init: RequestInit) {
    try {
      return await fetch(`${saasUrl}${pathname}`, {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
      })
    } catch {
      throw new HttpError(502, `Unable to reach ${saasUrl}`)
    }
  }

  async function requestTokens(
    body: Record<string, string>,
    previous?: Link,
  ): Promise<Link> {
    const response = await call("/app/api/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const Refused =
        response.status === 400 || response.status === 401
          ? LinkRefused
          : HttpError

      throw new Refused(502, `Authentication refused (${response.status})`)
    }

    const data = (await response.json()) as TokenResponse

    const link: Link = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? previous?.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
      botId: data.bot_id ?? previous?.botId ?? "",
      account: data.account ?? previous?.account,
      url: saasUrl,
    }

    writeLink(link)

    return link
  }

  let refreshing: Promise<Link> | undefined

  function refresh(link: Link) {
    refreshing ??= requestTokens(
      { grant_type: "refresh_token", refresh_token: link.refreshToken },
      link,
    ).finally(() => {
      refreshing = undefined
    })

    return refreshing
  }

  async function authorized(pathname: string, init: RequestInit = {}) {
    let link = readLink()

    if (!link) throw new HttpError(409, "This bot is not linked to the SaaS")

    if (link.expiresAt < Date.now() + 10_000) link = await refresh(link)

    const send = (token: string) =>
      call(pathname, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${token}` },
      })

    const response = await send(link.accessToken)

    if (response.status !== 401) return response

    return send((await refresh(link)).accessToken)
  }

  async function readJSON<T>(response: Response): Promise<T> {
    const data = (await response.json().catch(() => null)) as
      | (T & { error?: string })
      | null

    if (!data || (!response.ok && response.status !== 402))
      throw new HttpError(
        response.status === 404 ? 404 : 502,
        data?.error ?? `SaaS request failed (${response.status})`,
      )

    return data
  }

  async function getJob(id: string): Promise<Job> {
    const job = await readJSON<Job>(
      await authorized(`/app/api/jobs/${encodeURIComponent(id)}`),
    )

    // a finished job changes the quota
    if (job.status === "done" || job.status === "failed") cached = undefined

    return job
  }

  async function fetchStatus(link: Link): Promise<Status> {
    const fallback = {
      linked: true,
      botId: link.botId,
      account: link.account,
    }

    try {
      const response = await authorized(
        `/app/api/bots/${encodeURIComponent(link.botId)}/status`,
      )

      // revoked token or deleted bot: the dashboard has to be linked again
      if ([401, 403, 404].includes(response.status)) return { linked: false }
      if (!response.ok) return fallback

      const { account, quota } = (await response.json()) as Status

      return { linked: true, botId: link.botId, account, quota }
    } catch (error) {
      return error instanceof LinkRefused ? { linked: false } : fallback
    }
  }

  const back = (query: string) =>
    new Reply(302, undefined, { Location: `/ai/${query}` })

  return [
    {
      method: "GET",
      path: "/api/saas/status",
      async handler() {
        const link = readLink()

        if (!link) return { linked: false }
        if (cached && cached.expiresAt > Date.now()) return cached.status

        const status = await fetchStatus(link)

        cached = { status, expiresAt: Date.now() + STATUS_TTL }

        return status
      },
    },
    {
      method: "GET",
      path: "/api/saas/connect",
      handler({ req }) {
        const hosts = [new URL(origin()).host, req.headers.host ?? ""]

        if (!hosts.every((host) => LINKABLE_HOSTS.includes(hostname(host))))
          throw new HttpError(400, UNLINKABLE)

        for (const [key, value] of states)
          if (value.expiresAt < Date.now()) states.delete(key)

        const state = randomToken()
        const verifier = createVerifier()

        states.set(state, { verifier, expiresAt: Date.now() + STATE_DURATION })

        const query = new URLSearchParams({
          client: "local-dashboard",
          redirect_uri: redirectURI(),
          state,
          code_challenge: createChallenge(verifier),
          code_challenge_method: "S256",
        })

        return new Reply(302, undefined, {
          Location: `${saasUrl}/app/connect?${query}`,
        })
      },
    },
    {
      // the SameSite=Strict cookie is not sent here, the state authenticates
      method: "GET",
      path: "/api/saas/callback",
      public: true,
      async handler({ query }) {
        const state = query.get("state") ?? ""
        const code = query.get("code")
        const pending = states.get(state)

        states.delete(state)

        if (!pending || pending.expiresAt < Date.now())
          throw new HttpError(400, "Unknown or expired state")

        if (!code) return back("?error=denied")

        cached = undefined

        await requestTokens({
          grant_type: "authorization_code",
          code,
          code_verifier: pending.verifier,
          redirect_uri: redirectURI(),
        })

        return back("?linked=1")
      },
    },
    {
      method: "POST",
      path: "/api/saas/modify",
      async handler({ body }) {
        const { prompt } = await body<{ prompt?: unknown }>()

        if (
          typeof prompt !== "string" ||
          !prompt.trim() ||
          prompt.length > 10_000
        )
          throw new HttpError(400, "A prompt is required")

        const link = readLink()

        if (!link)
          throw new HttpError(409, "This bot is not linked to the SaaS")

        const response = await authorized(
          `/app/api/bots/${encodeURIComponent(link.botId)}/modifications`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt, files: snapshotProject(root) }),
          },
        )

        const data = await readJSON<{ jobId: string; checkoutUrl?: string }>(
          response,
        )

        cached = undefined

        return new Reply(response.status === 402 ? 402 : 202, {
          jobId: data.jobId,
          checkoutUrl: data.checkoutUrl,
        })
      },
    },
    {
      method: "GET",
      path: "/api/saas/jobs/:id",
      async handler({ params }) {
        const job = await getJob(params.id)

        if (job.result) {
          const paths = [
            ...job.result.files.map((file) => file.path),
            ...(job.result.deleted ?? []),
          ]

          job.result.original = paths.flatMap((filepath) => {
            try {
              return readProjectFile(root, filepath) ?? []
            } catch {
              return []
            }
          })
        }

        return job
      },
    },
    {
      method: "POST",
      path: "/api/saas/jobs/:id/apply",
      async handler({ params }) {
        const job = await getJob(params.id)

        if (job.status !== "done" || !job.result)
          throw new HttpError(409, "This job has no result to apply")

        return applyFiles(root, job.result.files, job.result.deleted)
      },
    },
  ]
}
