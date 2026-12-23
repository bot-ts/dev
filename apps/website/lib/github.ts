import { AppError } from "@/lib/errors"
import type { ProjectFile } from "@/lib/files"

const API = "https://api.github.com"

export const isRepoName = (name: string) =>
  /^[A-Za-z0-9._-]{1,100}$/.test(name) && !/^\.+$/.test(name)

/** Secrets stay out, and pushing workflows would need the "workflow" scope */
export const isPushable = (path: string) =>
  path !== ".env" && !path.startsWith(".github/workflows/")

export async function pushToGitHub(options: {
  token: string
  repo: string
  files: ProjectFile[]
  deleted?: string[]
  message: string
  private: boolean
  /** repository already used by this bot, "owner/name" */
  linkedRepo?: string | null
  /** required to commit on top of a repository not created by this bot */
  overwrite?: boolean
  fetch?: typeof fetch
}) {
  const request = async <T>(
    method: string,
    path: string,
    body?: unknown,
    allowed: number[] = [],
  ): Promise<{ status: number; data: T }> => {
    const response = await (options.fetch ?? fetch)(`${API}${path}`, {
      method,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${options.token}`,
        "User-Agent": "bot.ts",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!response.ok && !allowed.includes(response.status)) {
      if (response.status === 401) {
        throw new AppError(
          401,
          "Your GitHub authorization expired, link GitHub again",
          "github_unlinked",
        )
      }

      const detail = (await response.json().catch(() => null)) as {
        message?: string
      } | null

      throw new AppError(
        502,
        `GitHub: ${detail?.message ?? response.statusText}`,
      )
    }

    const data = (await response.json().catch(() => null)) as T

    return { status: response.status, data }
  }

  const { data: user } = await request<{ login: string }>("GET", "/user")
  const fullName = `${user.login}/${options.repo}`
  const base = `/repos/${fullName}`

  let repository = await request<{ default_branch: string; size: number }>(
    "GET",
    base,
    undefined,
    [404],
  )

  if (repository.status === 404) {
    // the Git Data API does not work on a repository without any commit
    repository = await request("POST", "/user/repos", {
      name: options.repo,
      private: options.private,
      auto_init: true,
    })
  } else if (
    options.linkedRepo !== fullName &&
    repository.data.size > 0 &&
    !options.overwrite
  ) {
    throw new AppError(
      409,
      `${fullName} already exists and is not empty`,
      "repo_exists",
    )
  }

  const branch = repository.data.default_branch
  const ref = () =>
    request<{ object: { sha: string } }>(
      "GET",
      `${base}/git/ref/heads/${branch}`,
      undefined,
      [404, 409],
    )

  let head = await ref()

  if (head.status !== 200) {
    await request("PUT", `${base}/contents/README.md`, {
      message: "Initial commit",
      content: Buffer.from(`# ${options.repo}\n`).toString("base64"),
    })
    head = await ref()
  }

  const parent = head.data.object.sha
  const { data: commit } = await request<{ tree: { sha: string } }>(
    "GET",
    `${base}/git/commits/${parent}`,
  )
  const { data: current } = await request<{ tree: { path: string }[] }>(
    "GET",
    `${base}/git/trees/${commit.tree.sha}?recursive=1`,
  )

  const files = options.files.filter((file) => isPushable(file.path))
  const tree: {
    path: string
    mode: "100644"
    type: "blob"
    sha: string | null
  }[] = []

  for (let index = 0; index < files.length; index += 5) {
    tree.push(
      ...(await Promise.all(
        files.slice(index, index + 5).map(async (file) => {
          const { data } = await request<{ sha: string }>(
            "POST",
            `${base}/git/blobs`,
            { content: file.content, encoding: "utf-8" },
          )

          return {
            path: file.path,
            mode: "100644" as const,
            type: "blob" as const,
            sha: data.sha,
          }
        }),
      )),
    )
  }

  if (options.linkedRepo === fullName) {
    const existing = new Set(current.tree.map((entry) => entry.path))
    const kept = new Set(files.map((file) => file.path))

    for (const path of options.deleted ?? []) {
      if (existing.has(path) && !kept.has(path)) {
        tree.push({ path, mode: "100644", type: "blob", sha: null })
      }
    }
  }

  const { data: newTree } = await request<{ sha: string }>(
    "POST",
    `${base}/git/trees`,
    { base_tree: commit.tree.sha, tree },
  )
  const { data: newCommit } = await request<{ sha: string }>(
    "POST",
    `${base}/git/commits`,
    { message: options.message, tree: newTree.sha, parents: [parent] },
  )

  await request("PATCH", `${base}/git/refs/heads/${branch}`, {
    sha: newCommit.sha,
  })

  return { repo: fullName, url: `https://github.com/${fullName}` }
}
