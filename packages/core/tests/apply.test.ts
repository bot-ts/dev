import { afterAll, describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { applyFiles, snapshotProject } from "../src/dashboard/project.js"

const directory = fs.mkdtempSync(path.join(os.tmpdir(), "botts-apply-"))
const root = path.join(directory, "project")
const outside = path.join(directory, "outside")

fs.mkdirSync(path.join(root, "src"), { recursive: true })
fs.mkdirSync(outside)
fs.writeFileSync(path.join(root, "package.json"), "{}")
fs.writeFileSync(path.join(root, "src", "old.ts"), "old")
fs.writeFileSync(path.join(root, ".env"), "BOT_TOKEN=secret")
fs.symlinkSync(outside, path.join(root, "src", "link"))

afterAll(() => fs.rmSync(directory, { recursive: true, force: true }))

describe("apply of a job result", () => {
  test("rejects the dangerous paths before any write", () => {
    for (const filepath of [
      "../evil.ts",
      "src/../../evil.ts",
      "/etc/passwd",
      "src\\..\\evil.ts",
      "C:/evil.ts",
      ".env",
      ".git/config",
      "node_modules/a/index.js",
      ".botts/saas.json",
      "src/link/evil.ts",
      "",
    ]) {
      expect(() =>
        applyFiles(root, [
          { path: "src/never.ts", content: "" },
          { path: filepath, content: "evil" },
        ]),
      ).toThrow("Rejected file path")
      expect(() => applyFiles(root, [], [filepath])).toThrow()
    }

    expect(fs.existsSync(path.join(root, "src", "never.ts"))).toBeFalse()
    expect(fs.readdirSync(outside)).toEqual([])
  })

  test("writes and deletes inside of the project", () => {
    const result = applyFiles(
      root,
      [{ path: "src/commands/new.ts", content: "new" }],
      ["src/old.ts"],
    )

    expect(result).toEqual({
      written: ["src/commands/new.ts"],
      deleted: ["src/old.ts"],
    })
    expect(fs.existsSync(path.join(root, "src", "old.ts"))).toBeFalse()
  })

  test("snapshots the sources and the package.json only", () => {
    expect(snapshotProject(root).map((file) => file.path)).toEqual([
      "src/commands/new.ts",
      "package.json",
    ])
  })
})
