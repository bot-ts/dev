---
description: Create projects and add elements from your own code with @ghom/bot.ts-cli.
---

# Programmatic API

`@ghom/bot.ts-cli` exports the functions used by `bot new` and `bot add`. They work **in memory**: a project is a list of files, and nothing is written to disk unless you do it.

```typescript
import fs from "node:fs/promises"
import path from "node:path"
import { addElement, createProject, listElements } from "@ghom/bot.ts-cli"

let files = await createProject({
  name: "my-bot",
  runtime: "node",
  packageManager: "npm",
  database: { client: "sqlite3" },
  template: { type: "npm", version: "10.0.0" },
})

const result = await addElement(files, {
  type: "slash",
  name: "hello",
  description: "Say hello",
})

files = result.files

console.log(result.created) // ["src/slash/hello.ts"]
console.log(listElements(files))

for (const file of files) {
  const target = path.join("my-bot", file.path)
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, file.content)
}
```

The interactive CLI is available on the `@ghom/bot.ts-cli/cli` entry.

## `createProject(options)`

Returns `Promise<VirtualFile[]>`, where `VirtualFile` is `{ path: string, content: string }`.

| Option | Type | Description |
| ------ | ---- | ----------- |
| `name` | `string` | Required, kebab-case |
| `description` | `string` | |
| `prefix` | `string` | Prefix of the textual commands |
| `locale` | `string` | Day.js locale |
| `runtime` | `"node" \| "bun" \| "deno"` | |
| `packageManager` | `"npm" \| "yarn" \| "pnpm" \| "bun" \| "deno"` | |
| `database` | `{ client: "sqlite3" \| "pg" \| "mysql2" \| null }` | |
| `template` | `{ type: "local", path } \| { type: "npm", version }` | A local path needs no network |

Secrets such as the bot token are not part of the options: the generated `.env` contains placeholders.

## `addElement(files, options)`

Returns `Promise<{ files, created, modified }>`. It throws if the target file already exists or if a parameter is invalid.

| Option | Description |
| ------ | ----------- |
| `type` | `"command"`, `"slash"`, `"listener"`, `"button"`, `"cron"`, `"table"` or `"namespace"` |
| `name` | File name. For a listener, `category.event` or a name completed by `params` |
| `description` | |
| `params` | Depends on the type, see below |

| Type | `params` |
| ---- | -------- |
| `command` | `channelType` (`"all"`, `"dm"`, `"guild"`), `botOwnerOnly` |
| `slash` | `guildOnly`, `botOwnerOnly`, `withSubs` |
| `listener` | `event`, `category`, `once` |
| `button` | `label`, `params` (`{ name: "string" \| "number" \| "boolean" }`, `name?` if optional) |
| `cron` | `schedule` (interval key or object, see [Cron](../usage/create-a-cron.md)) |
| `table` | `priority`, `columns` |
| `namespace` | `importCore` |

A `table` requires a project with a database. Adding a namespace also registers `#namespaces/*` in `package.json`.

The body of the generated elements contains the comment `// @botts-fill` where the logic has to be written.

## `listElements(files)`

Returns `{ type, name, path }[]` for the elements found in the project.

## Non-interactive CLI

The same generation is available from a shell, without prompts, with `--yes --json`: see the [CLI overview](overview.md#add-elements-without-prompts).
