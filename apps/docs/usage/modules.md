# Modules

A module is a self-contained feature folder that groups related bot elements together. Modules are auto-discovered at boot and their elements are loaded alongside the top-level ones.

## Structure

```
src/modules/<name>/
├── module.json         # Module metadata and dependencies
├── README.md           # Module documentation (optional)
├── *.ts                # Root files — exports dispatched by element type
├── commands/           # Textual commands
├── slash/              # Slash commands
├── buttons/            # Button handlers
├── listeners/          # Event listeners (category.event.ts)
├── cron/               # Cron jobs
├── tables/             # Database tables
└── namespaces/         # Shared utilities
```

Every subdirectory is optional — only include what the module needs.

## Managing modules

Modules are toggled in `modules.json` at the project root:

```json
{
  "keepDependencies": [],
  "modules": {
    "my-module": true,
    "disabled-module": false
  }
}
```

Use the CLI to manage them:

```bash
bot module install <source>  # npm package, git URL, local folder or tarball
bot module update            # update a module installed from npm
bot module enable            # enable a disabled module
bot module disable           # disable without deleting
bot module remove <name>     # permanently delete a module
```

`install` and `remove` do not prompt when you give them their argument, which is also how the **Modules** page of the [dashboard](dashboard.md) works. They accept:

| Flag | Description |
| ---- | ----------- |
| `-y, --yes` | Never prompt, fail if the argument is missing |
| `--json` | Print the result as JSON |
| `-n, --name <name>` | `install` only: directory name of the module |

Without `--name`, the module takes the name of its `module.json`, or else a name deduced from the source (the `bot.ts-module-` prefix is removed).

## Creating a module

### 1. Create the folder

```
src/modules/my-module/
```

### 2. Add a `module.json`

```json
{
  "name": "my-module",
  "description": "What this module does",
  "dependencies": {
    "some-package": "^1.0.0"
  }
}
```

The CLI reads this when enabling the module and installs any missing dependencies automatically.

### 3. Add elements

[Feature flags](feature-flags.md) apply to the elements of modules too.

Elements inside a module follow the exact same patterns as their top-level counterparts.

{% tabs %}
{% tab title="Command" %}

```typescript
// src/modules/my-module/commands/greet.ts
import { Command } from "#core/command"

export default new Command({
  name: "greet",
  description: "Greet someone",
  channelType: "all",
  async run(message) {
    await message.channel.send("Hello from my-module!")
  },
})
```

{% endtab %}
{% tab title="Slash" %}

```typescript
// src/modules/my-module/slash/greet.ts
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "greet",
  description: "Greet someone",
  async run(interaction) {
    await interaction.reply("Hello from my-module!")
  },
})
```

{% endtab %}
{% tab title="Listener" %}

```typescript
// src/modules/my-module/listeners/greet.messageCreate.ts
import { Listener } from "#core/listener"

export default new Listener({
  event: "messageCreate",
  description: "React to a specific message",
  async run(message) {
    if (message.content === "!ping") {
      await message.reply("pong!")
    }
  },
})
```

{% endtab %}
{% tab title="Cron" %}

```typescript
// src/modules/my-module/cron/reminder.ts
import { Cron } from "#core/cron"

export default new Cron({
  name: "reminder",
  description: "Daily reminder",
  schedule: "daily",
  async run() {
    // scheduled task
  },
})
```

{% endtab %}
{% endtabs %}

## Root files

TypeScript files placed directly in the module root (not in subdirectories) are automatically imported. All their exports are inspected and dispatched to the correct handler based on each element's `type` property. This lets you group related elements in a single file:

```typescript
// src/modules/my-module/index.ts
import { SlashCommand } from "#core/slash"
import { Listener } from "#core/listener"

export const greetCommand = new SlashCommand({
  name: "greet",
  description: "Greet someone",
  async run(interaction) {
    await interaction.reply("Hello!")
  },
})

export const joinListener = new Listener({
  event: "guildMemberAdd",
  description: "Welcome new members",
  async run(member) {
    await member.guild.systemChannel?.send(`Welcome ${member}!`)
  },
})
```

Non-element exports (plain objects, functions, types) are silently ignored.

## Namespaces in modules

Namespaces inside a module are accessible via the `#modules/*` path alias:

```typescript
import { myHelper } from "#modules/my-module/namespaces/helpers"
```

{% hint style="info" %}
Unlike top-level namespaces, module namespaces do not need to be registered manually in `package.json`. The `#modules/*` alias covers them automatically.
{% endhint %}

## Installing a module from npm

Modules can be published to npm and installed via the CLI:

```bash
bot module install @ghom/bot.ts-module-ai-assistant
# a given version
bot module install @ghom/bot.ts-module-ai-assistant@1.0.0
```

The CLI copies the module into `src/modules/<name>/` (here `ai-assistant`), without adding it to `node_modules`, and installs its dependencies. Restart the bot to load it.

---

## Module Publishing Convention

To maintain a consistent and standard community ecosystem, please follow these guidelines when creating and publishing modules.

### 1. Naming Convention

- **Official Modules**: Published under the `@ghom` scope with the prefix `@ghom/bot.ts-module-<name>` (e.g. `@ghom/bot.ts-module-ai-assistant`).
- **Community Modules**: Use the prefix `bot.ts-module-<name>` (e.g. `bot.ts-module-tickets`) or publish under your own organization scope (e.g. `@my-org/bot.ts-module-moderation`).
- **Kebab-Case**: Directory names and module names must always use `kebab-case`.

### 2. NPM Package Structure

To standardise development and publishing, custom modules are structured like standard NPM packages. During publication, all of the module's code files reside in a development `src/` directory, while metadata files remain at the root of the package.

When a module is installed or updated via the CLI, the installer automatically fetches files from the `src/` directory of the published package and extracts them directly into the root of the local module folder (`src/modules/<name>/`) to be immediately readable by the host framework.

An NPM-publishable module must look like this:

```
packages/modules/my-module/
├── package.json         # Package configuration for NPM publishing
├── module.json          # Module metadata for the bot.ts framework
├── tsconfig.json        # TypeScript configuration extending the framework's
├── README.md            # Documentation
└── src/                 # Code files (copied directly to local module root on install)
    ├── commands/        # Module commands (optional)
    ├── slash/           # Module slash commands (optional)
    └── namespaces/      # Module namespaces/helpers (optional)
```

#### The `package.json`

This file is required to publish to NPM. Include a `"files"` array to explicitly pack only your module's root metadata files and the `src/` folder:

```json
{
  "name": "bot.ts-module-my-module",
  "version": "1.0.0",
  "license": "MIT",
  "type": "module",
  "description": "A community module for bot.ts",
  "files": [
    "package.json",
    "module.json",
    "tsconfig.json",
    "README.md",
    "src"
  ]
}
```

#### The `tsconfig.json`

To align compiler rules with the framework, custom modules must import/extend the main project's `tsconfig.json` configuration:

```json
{
  "extends": "../../../tsconfig.json",
  "compilerOptions": {
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

#### The `module.json`

This file is read by the `bot.ts` framework. List the name of your module (which must match the directory name) and any of its package dependencies:

```json
{
  "name": "my-module",
  "description": "What this module does",
  "dependencies": {
    "axios": "^1.6.0"
  }
}
```

### 3. Publishing to NPM

Simply publish your module as a standard npm package from your module's root directory:

```bash
npm publish --access public
```

Once published, any developer can install it instantly in their `bot.ts` project by running:

```bash
bot module install bot.ts-module-my-module
```
