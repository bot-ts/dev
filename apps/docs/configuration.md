---
description: Everything you need to know about the bot's configuration file.
---

# Configuration

The bot is configured in `src/config.ts`, which exports an instance of `Config`:

```typescript
import { Options, Partials } from "discord.js"
import { z } from "zod"
import { Config } from "#core/config"

export const config = new Config({
  ignoreBots: true,
  openSource: true,
  envSchema: z.object({}),
  permissions: ["Administrator"],
  dashboard: { enabled: false },
  client: {
    intents: ["Guilds", "GuildMessages", "DirectMessages", "MessageContent"],
    partials: [Partials.Channel],
    makeCache: Options.cacheWithLimits(Options.DefaultMakeCacheSettings),
  },
})

export default config.options
```

{% hint style="danger" %}
The core imports your config file, so `config.ts` must **not** import runtime values from `#all`, nor from any `#core/*` module other than `#core/config`. Use `import type` for types, and `await import(...)` inside functions.
{% endhint %}

| Option | Default | Description |
| ------ | ------- | ----------- |
| `client` | required | Options of the discord.js `Client` |
| `envSchema` | required | [zod 4](https://zod.dev) schema of your custom `.env` variables |
| `permissions` | required | Permissions of the invitation link |
| `ignoreBots` | `false` | Ignore bot messages for textual commands |
| `openSource` | `false` | Link the source code in the help command |
| `getPrefix` | `BOT_PREFIX` | Prefix of a message |
| `detailCommand` | built in | Custom help of textual commands |
| `detailSlashCommand` | built in | Custom help of slash commands |
| `paginatorEmojis` | ⏪ ◀️ ▶️ ⏩ | Emojis of the paginator (`start`, `previous`, `next`, `end`) |
| `systemEmojis` | ✅ ❌ ⏳ ⚠️ | `success`, `error`, `loading`, `warning` |
| `systemMessages` | built in | Format of the system messages |
| `logger` | built in | [@ghom/logger](usage/use-logger.md) options |
| `ormCaching` | infinite | Default cache lifetime of the ORM, in milliseconds |
| `dashboard` | disabled | [Local dashboard](usage/dashboard.md) |

## Custom environment variables

```typescript
import { z } from "zod"
import { Config } from "#core/config"

export const config = new Config({
  // ...
  envSchema: z.object({
    API_KEY: z.string({ error: "API_KEY is missing in the .env file" }),
    MAX_USERS: z.coerce.number().int().default(10),
  }),
})
```

The values are validated at boot, and typed on `env`:

```typescript
import env from "#core/env"

env.MAX_USERS // number
```

## Runtime

The same project runs with Node.js, Bun or Deno. The `RUNTIME` and `PACKAGE_MANAGER` variables of `.env` tell the framework which one you use. The core loads your files from `src/`, or from `dist/` when you run the built project.

## 🌟 Switching Between Engines

Switching between engines (package manager and runtime) is a key feature of the framework's flexibility. This section explains why it's crucial to use the CLI for this process, the issues you might face if you bypass it, and how to perform the switch seamlessly with the `bot config engine` command.

---

### ❓ Why Use the CLI for Switching?

The CLI ensures that all necessary configurations are applied consistently across your project:

1. **Updates the `package.json` Scripts**

   - The CLI modifies the scripts to match the requirements of the selected engine.
   - For example, it adjusts commands for `bun` or `deno` versus `npm` or `pnpm`.

2. **Synchronizes `.env` Variables**

   - Specific engines may require additional environment variables or tweaks.
   - The CLI automatically updates `.env` to reflect these changes.

3. **Prevents Compatibility Issues**
   - Skipping the CLI might leave residual configurations for an old engine, leading to runtime errors or build failures.
   - The CLI ensures all settings are aligned with the current engine.

---

### ⚠️ What Happens If You Don’t Use the CLI?

If you manually switch engines without the CLI, you risk the following issues:

- **Broken Scripts**: Package manager commands may not work as expected, causing builds, installs, or runs to fail.
- **Environment Misconfiguration**: Missing or incorrect `.env` values might break compatibility with your engine.
- **Inconsistent Dependencies**: Certain engines manage dependencies differently, potentially causing version conflicts.
- **Lost Features**: Some CLI-enabled features might not function correctly due to missing configurations.

---

### 🛠 How to Switch Engines

Switching engines with the CLI is straightforward and interactive:

1. Run the command:

   ```bash
   bot config engine
   ```

2. Follow the prompts step-by-step:

   - The CLI will guide you through selecting a **package manager** (e.g., `npm`, `pnpm`, `bun`).
   - It will then prompt you to choose a **runtime** (e.g., `node`, `bun`, `deno`).

3. Confirm the selections:

   - Once you've completed the prompts, the CLI will apply the changes automatically.

4. You're done!
   - Your `package.json` scripts and `.env` are now updated for the selected engine.

---

### ✨ Example Interaction

Here's an example of what using the command might look like:

```bash
bot config engine
```

**CLI Prompt:**

```
Select your package manager:
> npm
  yarn
  pnpm
  bun
```

**CLI Prompt:**

```
Select your runtime:
> node
  bun
  deno
```

**CLI Response:**

```
Engine configuration updated successfully!
Scripts in package.json and values in .env have been synchronized.
```

By following these steps, you ensure that your project is always aligned with the chosen engine, avoiding potential pitfalls and maximizing compatibility.

## ✏️ Custom system message

You can create your own system message template from the configuration file.&#x20;

For example, if you want to force embedding all messages and to replace all embed titles by author properties to add the bot's avatar on header, add the following code to your configuration file:

```typescript
import { EmbedBuilder } from "discord.js"
import { Config } from "#core/config"

export const config = new Config({
  // ...
  systemMessages: async (type, data, client) => {
    const { systemColors } = await import("#core/util")

    if (typeof data === "string" || data instanceof Error)
      return {
        embeds: [
          new EmbedBuilder()
            .setColor(systemColors[type])
            .setAuthor({
              name: data instanceof Error ? data.message : "System message",
              iconURL: client.user?.displayAvatarURL(),
            })
            .setDescription(data instanceof Error ? data.stack ?? null : data),
        ],
      }

    return {
      embeds: [
        new EmbedBuilder()
          .setColor(systemColors[type])
          .setAuthor({
            name: data.header ?? "System message",
            iconURL: client.user?.displayAvatarURL(),
          })
          .setDescription(
            data.body instanceof Error
              ? data.body.stack ?? null
              : data.body ?? null,
          )
          .setFooter(data.footer ? { text: data.footer } : null),
      ],
    }
  },
})
```
