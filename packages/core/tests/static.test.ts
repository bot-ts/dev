import { afterAll, describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { resolveStaticFile } from "../src/dashboard/static.js"

const directory = fs.mkdtempSync(path.join(os.tmpdir(), "botts-static-"))
const root = path.join(directory, "out")

fs.mkdirSync(path.join(root, "stats"), { recursive: true })
fs.writeFileSync(path.join(root, "index.html"), "home")
fs.writeFileSync(path.join(root, "stats", "index.html"), "stats")
fs.writeFileSync(path.join(directory, "secret.txt"), "secret")
fs.symlinkSync(path.join(directory, "secret.txt"), path.join(root, "link.txt"))

afterAll(() => fs.rmSync(directory, { recursive: true, force: true }))

describe("static files", () => {
  test("serves the index of a route", () => {
    for (const url of ["/stats", "/stats/", "/stats/index.html"])
      expect(resolveStaticFile(root, url)).toEndWith(
        path.join("stats", "index.html"),
      )
    expect(resolveStaticFile(root, "/")).toEndWith("index.html")
  })

  test("rejects the paths outside of the root", () => {
    for (const url of [
      "/../secret.txt",
      "/%2e%2e/secret.txt",
      "/..%2fsecret.txt",
      "/stats/%2e%2e%2f%2e%2e%2fsecret.txt",
      "/..%5csecret.txt",
      "/%00",
      "/%",
      "/link.txt",
    ])
      expect(resolveStaticFile(root, url)).toBeNull()
  })
})
