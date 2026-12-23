---
description: Enable or disable a command, button, listener or cron job, globally or per guild.
---

# Feature flags

Every command, slash command, listener, button and cron job can be disabled without restarting the bot, globally or for one guild. You can do it from the **Elements** page of the [dashboard](dashboard.md), or from your code.

## What happens when an element is disabled

| Element | Behaviour |
| ------- | --------- |
| Textual command | The bot replies `This command is disabled.` Sub commands follow their root command. |
| Slash command | Ephemeral reply `This command is disabled.` The command stays registered on Discord. |
| Button | Ephemeral reply `This command is disabled.` |
| Listener | Silently ignored |
| Cron job | Silently skipped on schedule |

A guild override wins over the global flag, and an element without any flag is enabled.

{% hint style="warning" %}
Native listeners are elements too. Disabling `command.messageCreate` or `slash.interactionCreate` stops every textual or slash command.
{% endhint %}

## From your code

```typescript
import { flags } from "#core/flags"
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "feature",
  description: "Toggle the daily cron job in this guild",
  guildOnly: true,
  botOwnerOnly: true,
  async run(interaction) {
    const enabled = await flags.isEnabled(
      "cron",
      "daily",
      interaction.guildId,
    )

    await flags.set("cron", "daily", !enabled, interaction.guildId ?? undefined)
    await interaction.reply(`daily is now ${enabled ? "off" : "on"}`)
  },
})
```

| Method | Description |
| ------ | ----------- |
| `flags.isEnabled(type, name, guildId?)` | `type` is `"command"`, `"slash"`, `"listener"`, `"button"` or `"cron"` |
| `flags.set(type, name, enabled, guildId?)` | `enabled` is a boolean, or `null` to remove the flag |
| `flags.describe(type, name)` | Returns `{ enabled, guildOverrides }` |

The name of an element is its `name` option. A listener has no `name`: use its file name without `.ts` and `.native`, such as `welcome.guildMemberAdd`.

A cron job has no guild of its own, so only its global flag applies to the schedule. A custom check such as the one above can use a guild override inside the job. The **run** button of the dashboard runs a cron job even if it is disabled.

## Storage

With a database, flags are stored in the `botts_feature_flags` table (SQLite, PostgreSQL and MySQL). Without database, they are stored in `.botts/flags.json`. They are cached in memory: if you edit the table by hand, restart the bot.
