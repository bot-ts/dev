import { expect, test } from "bun:test"
import { pushToGitHub } from "@/lib/github"

function fakeGitHub(repository: { size: number } | null) {
  const calls: { method: string; path: string; body?: unknown }[] = []
  let exists = repository !== null

  const fetch = async (url: string | URL | Request, init?: RequestInit) => {
    const path = String(url).replace("https://api.github.com", "")
    const method = init?.method ?? "GET"
    calls.push({
      method,
      path,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    })
    const json = (data: unknown, status = 200) =>
      Response.json(data, { status })

    if (path === "/user") return json({ login: "ada" })
    if (path === "/user/repos") {
      exists = true
      return json({ default_branch: "main", size: 0 }, 201)
    }
    if (path === "/repos/ada/bot") {
      return exists
        ? json({ default_branch: "main", ...repository })
        : json({ message: "Not Found" }, 404)
    }
    if (path.includes("/git/ref/")) return json({ object: { sha: "c1" } })
    if (path.includes("/git/commits/")) return json({ tree: { sha: "t1" } })
    if (path.includes("/git/trees/")) {
      return json({ tree: [{ path: "src/old.ts" }] })
    }

    return json({ sha: "new" })
  }

  return { calls, fetch: fetch as typeof globalThis.fetch }
}

const push = (fetch: typeof globalThis.fetch, extra = {}) =>
  pushToGitHub({
    token: "t",
    repo: "bot",
    private: true,
    message: "m",
    files: [
      { path: "src/a.ts", content: "a" },
      { path: ".env", content: "SECRET" },
      { path: ".github/workflows/tests.yml", content: "w" },
    ],
    fetch,
    ...extra,
  })

test("creates the repository and commits without secrets", async () => {
  const github = fakeGitHub(null)

  expect(await push(github.fetch)).toEqual({
    repo: "ada/bot",
    url: "https://github.com/ada/bot",
  })
  expect(github.calls.find((c) => c.path === "/user/repos")?.body).toEqual({
    name: "bot",
    private: true,
    auto_init: true,
  })
  expect(JSON.stringify(github.calls)).not.toContain("SECRET")
  expect(
    github.calls.filter((c) => c.path.endsWith("/git/blobs")),
  ).toHaveLength(1)
  expect(github.calls.at(-1)?.method).toBe("PATCH")
})

test("asks before writing in an existing repository", async () => {
  const github = fakeGitHub({ size: 12 })

  await expect(push(github.fetch)).rejects.toThrow("already exists")
  await push(github.fetch, { overwrite: true })
})

test("removes the deleted files of a linked repository", async () => {
  const github = fakeGitHub({ size: 12 })

  await push(github.fetch, { linkedRepo: "ada/bot", deleted: ["src/old.ts"] })

  expect(
    github.calls.find((c) => c.method === "POST" && c.path.endsWith("/trees"))
      ?.body,
  ).toMatchObject({
    base_tree: "t1",
    tree: [{ path: "src/a.ts" }, { path: "src/old.ts", sha: null }],
  })
})
