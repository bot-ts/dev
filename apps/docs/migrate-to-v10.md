---
description: Upgrade a v9 project to bot.ts v10, where the core lives in @ghom/bot.ts-core.
---

# Migrate to v10

Version 10 moves the core of the framework out of your project, into the `@ghom/bot.ts-core` package. Your project keeps your elements, `src/config.ts`, `src/types.ts`, the native elements and `src/core/database.ts`.

{% hint style="warning" %}
Commit or back up your project before starting. If you modified files of `src/core` (other than `database.ts`), list your changes first: those files are no longer used.
{% endhint %}

{% hint style="info" %}
If your project is small, the fastest way is to generate a new one with `bot new`, then copy your own elements, config, types, tables, namespaces and `.env` into it.
{% endhint %}

## Requirements

- Node.js `>=22.22.0` (if you use Node.js), or a recent Bun or Deno
- The version 10 of the CLI, `@ghom/bot.ts-cli`

## 1. Dependencies

In `package.json`, set these versions in `dependencies`:

```json
{
  "@ghom/bot.ts-core": "^10.0.0",
  "discord.js": "14.28.1",
  "dotenv": "^18.0.10",
  "node-cron": "^4.6.0",
  "zod": "^4.6.7"
}
```

To use the [dashboard](usage/dashboard.md), add `@ghom/bot.ts-dashboard` to `optionalDependencies`. Then install.

## 2. Path aliases

`#core/*` and `#all` now point to the package. In `package.json`:

```json
{
  "imports": {
    "#core/*": "@ghom/bot.ts-core/*",
    "#all": "@ghom/bot.ts-core"
  }
}
```

Keep your other aliases (`#config`, `#types`, `#tables/*`, ...). In `tsconfig.json`, under `compilerOptions.paths`:

```json
{
  "#core/*": ["./node_modules/@ghom/bot.ts-core/src/*"],
  "#all": ["./node_modules/@ghom/bot.ts-core/src/index.ts"]
}
```

Your imports such as `import { Command } from "#core/command"` do not change. Also copy `rollup.config.mjs` and `compatibility.json` from the [template](https://github.com/bot-ts/dev/tree/master/apps/framework): the core must stay external when building.

## 3. Entry points and native files

1. Replace `src/index.ts` and `src/index.test.ts` with the [template ones](https://github.com/bot-ts/dev/tree/master/apps/framework/src). They now call `app.setup()` before the handlers and `app.startDashboard()` before the login.
2. Replace your `*.native.ts` files (and `src/buttons/pagination.native.ts`) with the template ones. Re-apply your changes to the files you renamed without `.native`.
3. Delete every file of `src/core/` except `database.ts`.
4. Regenerate `database.ts` with `bot config database`. It now imports `database` from `@ghom/bot.ts-core` and calls `database.connect()`.

`app.setup()` loads `src/core/database.ts`. The core finds your `config.ts`, `types.ts` and elements in the directory the bot is started from.

## 4. config.ts

Since the core itself imports your config, `src/config.ts` must **not** import runtime values from `#all`, or from any `#core/*` module other than `#core/config`. Import types only (`import type`), or import inside a function:

```typescript
import type { UnknownMessage } from "#core/command"

export async function getPrefix(message: UnknownMessage) {
  const tools = await import("#namespaces/tools")
  return tools.getGuildPrefix(message.guild)
}
```

## 5. Library changes

### zod 4 (`envSchema`)

```typescript
import { z } from "zod"

export const envSchema = z.object({
  API_KEY: z.string({ error: "API_KEY is missing in the .env file" }),
  MAX_USERS: z.coerce.number().int().positive().default(10),
  CONTACT: z.email().optional(),
  VERBOSE: z.stringbool().default(false),
})
```

The `message`, `invalid_type_error` and `required_error` options of zod 3 are replaced by `error`. String formats are top level functions (`z.email()`, `z.url()`).

### node-cron 4

Core schedules your [cron jobs](usage/create-a-cron.md) for you, and `runOnStart` still works. If you used `node-cron` directly: the `scheduled` and `runOnInit` options no longer exist (`task.execute()` runs a task once), and a task can be removed with `task.destroy()`. `Cron` also has a `destroy()` method.

### dotenv 18

The core loads `.env` for you. Existing environment variables are not overridden.

### discord.js 14.28

- `ephemeral: true` is deprecated: use `flags: MessageFlags.Ephemeral`.
- The `ready` event is now `clientReady`.
- `Role#color` is deprecated: use `colors`.

See [Upgrading discord.js](troubleshooting.md#upgrading-discordjs-1428) for details.

### Buttons

A button is identified by its `name` option, and the parameters are received as one object: `run(interaction, { userId })`. See [Button](usage/create-a-button.md).

### Cooldowns

Trigger a cooldown with `message.triggerCooldown()`.

## New in v10

- [Dashboard](usage/dashboard.md), with usage statistics, logs, database browser and more
- [Feature flags](usage/feature-flags.md) to disable elements globally or per guild
- [bot.ts cloud](usage/cloud.md) to create and modify bots from a prompt
- A [programmatic API](command-line/programmatic-api.md) and non-interactive flags in the CLI

## Check

{% tabs %}
{% tab title="npm" %}

```bash
npm run test
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn test
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm test
```

{% endtab %}
{% tab title="bun" %}

```bash
bun run test
```

{% endtab %}
{% endtabs %}
