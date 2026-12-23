---
description: The bot command and the package.json scripts.
---

# CLI Overview

## CLI commands

The `bot` command comes with the [@ghom/bot.ts-cli](https://www.npmjs.com/package/@ghom/bot.ts-cli) package. Type `bot <command> --help` to get help about a sub command.

| Command | Description |
| ------- | ----------- |
| `bot new` | Generate a new bot |
| `bot add <type> [name]` | Generate a `command`, `slash`, `listener`, `button`, `cron`, `table` or `namespace` |
| `bot config database` | Set, change or remove the database |
| `bot config engine` | Change the runtime and package manager |
| `bot module <action>` | `install <source>`, `update`, `enable`, `disable` or `remove <name>` a [module](../usage/modules.md#managing-modules) |

Without global installation, run it through your package manager: `npx bot`, `yarn dlx @ghom/bot.ts-cli`, `pnpx @ghom/bot.ts-cli` or `bunx bot`.

## Add elements without prompts

Every `bot add <type> [name]` accepts:

| Flag | Description |
| ---- | ----------- |
| `-y, --yes` | No prompt: use the flags and default values. The name is then required |
| `--json` | Print `{"created": [...], "modified": [...]}` |
| `--force` | Overwrite the file if it already exists |
| `--description <text>` | Description of the element |

```bash
bot add command ping --yes --json --description "Replies with pong"
```

| Type | Specific flags |
| ---- | -------------- |
| `command` | `--channel-type <all\|dm\|guild>`, `--owner-only` |
| `slash` | `--guild-only`, `--owner-only`, `--subcommands` |
| `listener` | `--event <event>`, `--category <category>`, `--once` |
| `button` | `--label <label>`, `--param <name:type...>` (`string`, `number`, `boolean`; `name?` if optional) |
| `cron` | `--schedule <name or JSON>` |
| `table` | `--priority <number>`, `--column <name[:type][:required][:unique]...>` or `name:primary` |
| `namespace` | `--import-core` |

The same generation is available as a [programmatic API](programmatic-api.md).

## package.json scripts

Run them with `npm run`, `yarn`, `pnpm` or `bun run`. The CLI generates them for your runtime and package manager.

| Script | Description |
| ------ | ----------- |
| [build](build.md) | Compile `src/` to `dist/` |
| [start](start.md) | Run the bot |
| [format](format.md) | Format and fix the files with Biome |
| `check` | Biome check and TypeScript type check |
| [watch](watch.md) | Run and restart on changes (Bun and Deno) |
| [test](test.md) | Format, check the types and boot the bot |
| [update](update.md) | Update the native files of bot.ts |
| [readme](readme.md) | Generate a readme from your bot files |
| [final](final.md) | Production build |
