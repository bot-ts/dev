---
description: Read this category if you have any issues with the framework or the CLI.
---

# Troubleshooting

## PSSecurityException on install

When using the CLI, your console displays an error of type **PSSecurityException**. (picture attached)

![](.gitbook/assets/troubleshooting.png)

### Fix PSSecurityException

Open your **PowerShell** **as administrator** and simply enter the following command.

```bash
set-executionpolicy remotesigned
```

## Restricted imports

For any Node.js built-in package. Exemple for `util`:

```typescript
import { inspect } from "util"
```

```
'util' import is restricted from being used by a pattern.
```

### Fix restricted imports

Replace `"util"` by `"node:util"`

## The CLI crashes on Bun after ~16 answers

The fix is not yet found. [Issue 15174](https://github.com/oven-sh/bun/issues/15174)

## The CLI's `new` command is stuck at the final step with Deno

### Fix CLI stuck with Deno

Use `bun` or `node` to run the CLI instead. Example:

```bash
bot new
# or
npx @ghom/bot.ts-cli new
# or
bunx @ghom/bot.ts-cli new
```

## Upgrading discord.js (14.28)

Bot.ts targets discord.js `14.28.1` (Node.js `>=18` for discord.js itself, `>=22.22` for the framework). If your own code uses the APIs below, update it.

### `ephemeral` is deprecated

Use the `Ephemeral` message flag in `reply`, `followUp` and `deferReply`. The `fetchReply` option is deprecated too, use `withResponse` (the `interaction.fetchReply()` method is fine).

```typescript
import { MessageFlags } from "discord.js"

await interaction.reply({
  content: "Only you can see this",
  flags: MessageFlags.Ephemeral,
})
```

### `ready` event is now `clientReady`

```typescript
import { Listener } from "#core/listener"

export default new Listener({
  event: "clientReady",
  description: "Log that the bot is ready",
  once: true,
  async run(client) {
    console.log(`Logged in as ${client.user.tag}`)
  },
})
```

### Role `color` is deprecated

Use `colors` instead. Gradient colors can be cleared with `null`.

```typescript
await role.edit({
  colors: { primaryColor: 0x5865f2, secondaryColor: null },
})
```

### `authorizingIntegrationOwners` is a class

`interaction.authorizingIntegrationOwners` is now an `AuthorizingIntegrationOwners` instance (`guildId`, `userId`, `guild`, `user`, `toJSON()`) instead of the raw API map.

```typescript
const userId = interaction.authorizingIntegrationOwners.userId
```

### New features

- **Modal components**: radio group, checkbox group and checkbox, read with `ModalSubmitFields#getRadioGroup`, `getCheckboxGroup` and `getCheckbox`.
- **Voice messages**: send them with the `MessageFlags.IsVoiceMessage` flag and an attachment `duration` and `waveform`.
- **`BaseChannel#permissions`**: the permissions of the bot (`appPermissions`) and of the interaction user are now available on channels received from an interaction.

## `Missing "config" export` at boot

The core loads `config.ts` from the `src` (or `dist`) directory of the **current working directory**. Start the bot from the root of your project.

## `ReferenceError: Cannot access ... before initialization`

Your `config.ts` imports a runtime value from `#all` or from a core module other than `#core/config`, which creates an import cycle. See [Configuration](configuration.md).

