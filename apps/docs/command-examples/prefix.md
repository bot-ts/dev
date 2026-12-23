---
description: >-
  Example of creating a command to assign a new prefix to the bot for each
  guild.
---

# Prefix

## Creating the table

A [database](../usage/use-database.md) is required. First, generate a table which stores the configuration of each guild.

```bash
bot add table guild
```

Open `src/tables/guild.ts`. We only need an incremented `_id`, the `id` of the guild on Discord, and its `prefix`.

```typescript
import { Table } from "@ghom/orm"

export default new Table({
  name: "guild",
  columns: (col) => ({
    _id: col.increments(),
    id: col.string().unique(),
    prefix: col.string().nullable(),
  }),
})
```

## Creating the prefix getter in a namespace

```bash
bot add namespace tools
```

In `src/namespaces/tools.ts`, create a function which returns the prefix of the guild, or the default prefix.

```typescript
import type * as discord from "discord.js"
import env from "#core/env"
import guildTable from "#tables/guild"

export async function getGuildPrefix(
  guild?: discord.Guild | null,
): Promise<string> {
  if (guild) {
    const data = await guildTable.query
      .where("id", guild.id)
      .select("prefix")
      .first()

    if (data?.prefix) return data.prefix
  }

  return env.BOT_PREFIX
}
```

## Tell the system how to access the guild prefix

Add the `getPrefix` option to `src/config.ts`. The namespace is imported inside the function, because `config.ts` cannot import runtime values of the core (see [Configuration](../configuration.md)).

```typescript
import { Config } from "#core/config"

export const config = new Config({
  // ...
  async getPrefix(message) {
    const tools = await import("#namespaces/tools")
    return tools.getGuildPrefix(message.guild)
  },
  // ...
})
```

The system now uses the guild prefix, in the help menu and for textual commands.

## Creating the command

```bash
bot add command prefix
```

The command shows the current prefix, or changes it when one is given.

```typescript
import { Command } from "#core/command"
import { getGuildPrefix } from "#namespaces/tools"
import guildTable from "#tables/guild"

export default new Command({
  name: "prefix",
  description: "Edit or show the bot prefix",
  guildOwnerOnly: true,
  channelType: "guild",
  positional: [
    {
      name: "prefix",
      description: "The new prefix",
      type: "string",
      validate: (value: string) => value.length < 10 && /^\S/.test(value),
    },
  ],
  async run(message) {
    const prefix = message.args.prefix

    if (!prefix)
      return message.channel.send(
        `My current prefix is \`${await getGuildPrefix(message.guild)}\``,
      )

    await guildTable.query
      .insert({ id: message.guild.id, prefix })
      .onConflict("id")
      .merge()

    await message.channel.send(`My new prefix is \`${prefix}\``)
  },
})
```

## Usage

```bash
# Change "." to "!"
.prefix "!"

# Show the current prefix
!prefix

# Or, if you do not know the current prefix, mention the bot
@botMention
```
