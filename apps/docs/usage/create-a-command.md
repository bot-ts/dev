# Command

## Create a textual command

To create a command it is recommended to use the [CLI](https://www.npmjs.com/package/@ghom/bot.ts-cli) to correctly generate the body of the command.

### CLI pattern

```bash
bot add command
```

### Define message origin

Once your command is created, **If you want handle messages from GuildChannels only or from DMChannel only**, follow these steps.

{% tabs %}
{% tab title="GuildChannel only" %}

```typescript
import { Command } from "#core/command"

export default new Command({
  channelType: "guild",

  // ...some properties
})
```

{% endtab %}

{% tab title="DMChannel only" %}

```typescript
import { Command } from "#core/command"

export default new Command({
  channelType: "dm",

  // ...some properties
})
```

{% endtab %}
{% endtabs %}

### Setup a cooldown

To set up a cooldown, you simply need to add the `cooldown` property when you create the command, define the duration you want in milliseconds, and trigger the cooldown where you want in the command body. The types are `ByUser`, `ByGuild`, `ByChannel` and `Global`. Example:

```typescript
import { Command } from "#core/command"
import { CooldownType } from "#core/util"

declare function canAccessHourly(): boolean
declare function processHourly(): Promise<void>

export default new Command({
  name: "hourly",
  description: "Claim your hourly reward",
  cooldown: {
    duration: 1000 * 60 * 60, // 1 hour of cooldown
    type: CooldownType.Global,
  },
  async run(message) {
    if(canAccessHourly()) {
      // trigger the cooldown only if hourly is triggered
      message.triggerCooldown()

      await processHourly()
    }
  }
})
```

{% hint style="info" %}
If you forget the `message.triggerCooldown()` in the command, a warn appear in server logs on loading of the command.
{% endhint %}

### Arguments

A command can have many arguments. This framework considers that Discord bot commands should resemble Unix commands in their syntax. You will therefore find some similarities between CLIs and the commands of your Discord bot.

{% hint style="warning" %}
A line break **is not a valid argument separator**. If you want to break the line before putting an argument, add a space at the start of argument. ([issue#19](https://github.com/bot-ts/framework/issues/19#issue-1084182563))
{% endhint %}

{% hint style="info" %}
The `name` and `description` argument properties are obligatory.
{% endhint %}

#### Categories of arguments

There are three specific types of arguments based on the [Yargs](http://yargs.js.org) parser, here is a short overview.

{% tabs %}
{% tab title="Positional" %}
The most common type of argument on Discord bots. It is used to define values according to their positioning in the command typed.

```typescript
import { Command } from "#core/command"

export default new Command({
  name: "cmd",
  description: "A command",
  channelType: "all",
  positional: [
    {
      name: "name",
      description: "A name positional",
      type: "string",
    },
  ],
  async run(message) {
    console.log(message.args.name) // string | null
  },
})
```

The last code example will be used like that on Discord:

- `!cmd "multiline value"`
- `!cmd value`
  {% endtab %}

{% tab title="Option" %}
This kind of argument is used for options, most often optional.

```typescript
import { Command } from "#core/command"

export default new Command({
  name: "cmd",
  description: "A command",
  channelType: "all",
  options: [
    {
      name: "name",
      description: "A name option",
      type: "string",
    },
  ],
  async run(message) {
    console.log(message.args.name) // string | null
  },
})
```

The last code example will be used like that on Discord:

- `!cmd --name "multiline value"`
- `!cmd --name value`
  {% endtab %}

{% tab title="Flag" %}
The flag is an argument of type "present or not" which returns a boolean. You can also assign it values such as `on/off` or `1/0` or `true/false` or `Y/N`, it will always return a boolean.

```typescript
import { Command } from "#core/command"

export default new Command({
  name: "cmd",
  description: "A command",
  channelType: "all",
  flags: [
    {
      name: "named",
      flag: "n",
      description: "Is named flag",
    },
  ],
  async run(message) {
    console.log(message.args.named) // true | false
  },
})
```

The last code example will be used like that on Discord:

| Command            | Returning value |
| ------------------ | --------------- |
| `!cmd --named off` | `false`         |
| `!cmd --named`     | `true`          |
| `!cmd -n`          | `true`          |
| `!cmd`             | `false`         |

{% endtab %}

{% tab title="Rest" %}
Represents all command text that was not passed as an argument.

```typescript
import { Command } from "#core/command"

export default new Command({
  name: "cmd",
  description: "A command",
  channelType: "all",
  rest: {
    name: "name",
    description: "The rest of arguments",
    required: true,
  },
  async run(message) {
    console.log(message.args.name) // string
  },
})
```

The last code example will be used like that on Discord:

- `!cmd multiline value`
- `!cmd value`
  {% endtab %}
  {% endtabs %}

#### Required arguments

If argument is required, it will never have the `null` value and will return an error message before the execution of the command if it is missing. The command will then not be executed.

#### Casting types

You can use the `type` property to force a certain type of input and convert the textual input into an object of the type you want.&#x20;

For example if I want the user to mention a member as positional, and retrieve the `GuildMember` mentioned in the body of my command, I can use the `type` property like this:

```typescript
import { Command } from "#core/command"

export default new Command({
  name: "cmd",
  description: "A command",
  channelType: "all",
  positional: [
    {
      name: "target",
      description: "The mentioned member",
      type: "member",
      required: true,
    },
  ],
  async run(message) {
    console.log(message.args.target) // GuildMember
  },
})
```

All types are available in `src/types.ts` (see [custom types](add-a-custom-type.md)), and you can add custom types there. Please refer to the types file for an exhaustive list of existing types.

### Middlewares

Middlewares are powerful tools that allow you to execute code before a command runs. They can be used for validation, data processing, or any other pre-command logic. In bot.ts, middlewares must be created in custom namespaces.

#### Creating a Middleware Namespace

First, create a namespace for your middlewares using the CLI:

```bash
bot add namespace
```

When prompted, name your namespace (e.g., "middlewares").

#### Middleware Structure

A middleware file exports instances of `Middleware`. The first argument of its function is the context: the message of a textual command, or the interaction of a slash command.

```typescript
import { type GuildMessage, Middleware } from "#core/command"

export const checkRole = new Middleware<GuildMessage>(
  "checkRole", // middleware name
  async (message, data) => {
    // Check if user has required role
    const hasRole = message.member.roles.cache.has("ROLE_ID")

    if (!hasRole)
      return {
        result: "You don't have the required role!",
        data: null,
      }

    return {
      result: true,
      data: { ...data, hasRole: true },
    }
  },
)
```

#### Middleware Return Type

A middleware must return a `MiddlewareResult` object with:

- `result`:
  - `true` to continue command execution
  - `false` to silently stop command execution
  - `string` to stop command execution and display an error message
- `data`: Additional data merged into the data received by the next middlewares

#### Using Middlewares in Commands

To use middlewares in your commands, add them to the `middlewares` array:

```typescript
import { Command } from "#core/command"
import { checkRole } from "#namespaces/middlewares"

export default new Command({
  name: "haverole",
  description: "Command that requires a specific role",
  channelType: "guild",
  middlewares: [checkRole],
  run: async (message) => {
    // Command will only run if checkRole middleware returns true
    await message.reply("You have the required role!")
  },
})
```

#### Middleware Chain

Middlewares run in order. Each one receives the data of the previous ones through the `data` parameter:

```typescript
import { type GuildMessage, Middleware } from "#core/command"

export const checkRole = new Middleware<GuildMessage>(
  "checkRole",
  async (message) => {
    if (!message.member.roles.cache.has("ROLE_ID"))
      return { result: "You don't have the required role!", data: null }

    return { result: true, data: { hasRole: true } }
  },
)

export const validateUser = new Middleware<GuildMessage>(
  "validateUser",
  async (message, data) => {
    // data.hasRole comes from the previous middleware
    return {
      result: true,
      data: { ...data, userId: message.author.id },
    }
  },
)
```

#### Best Practices

1. Always create middlewares in a custom namespace
2. Use descriptive names for your middlewares (it will be used for error handling and documentation)
3. Keep middleware logic focused and single-purpose
4. Handle edge cases and provide clear error messages
5. Document the data your middleware expects and provides

## Create a slash command

Slash commands are Discord's native way to create interactive commands that appear when users type `/` in a Discord channel. bot.ts provides a powerful system to create and manage slash commands with full TypeScript support.

### Using the CLI

The easiest way to create a new slash command is to use the CLI:

```bash
bot add slash
```

The CLI will guide you through the process by asking:

1. The command name
2. A description for the command
3. Whether the command is guild-only
4. Whether the command is bot owner only
5. Whether the command will have subcommands or options

With `--yes`, the CLI uses the flags and default values instead (see the [CLI overview](../command-line/overview.md#add-elements-without-prompts)).

After answering these questions, a new file will be created in the `src/slash` directory with your command name.

### Command Structure

A slash command file exports a default instance of `SlashCommand`. Here's a basic example:

```typescript
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "hello",
  description: "Replies with Hello World!",
  run: async (interaction) => {
    await interaction.reply("Hello World!")
  },
})
```

### Command Options

The `SlashCommand` constructor accepts the following options:

| Option            | Type                          | Description                                           |
| ----------------- | ----------------------------- | ----------------------------------------------------- |
| `name`            | `string`                      | The name of the command (required)                    |
| `description`     | `string`                      | A description of what the command does (required)     |
| `channelType`     | `"guild" \| "dm" \| "thread"` | Where the command can be used                         |
| `guildOnly`       | `boolean`                     | Whether the command can only be used in guilds        |
| `guildOwnerOnly`  | `boolean`                     | Only the guild owner, requires `guildOnly: true`      |
| `botOwnerOnly`    | `boolean`                     | Whether the command can only be used by bot owners    |
| `userPermissions` | `PermissionsString[]`         | Default member permissions required by Discord        |
| `allowRoles`      | `RoleResolvable[]`            | Role ids allowed to use the command (guild only)      |
| `denyRoles`       | `RoleResolvable[]`            | Role ids denied from using the command (guild only)   |
| `middlewares`     | `Middleware[]`                | Custom middleware functions to run before the command |
| `run`             | `Function`                    | The function that executes when the command is used   |
| `build`           | `Function`                    | Optional function to customize the command builder    |

### Adding Command Options

You can add options to your slash command using the `build` function:

```typescript
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "greet",
  description: "Greet someone!",
  // builder is a discord.SlashCommandBuilder with the name and description set
  build(builder) {
    builder.addStringOption((option) =>
      option
        .setName("user")
        .setDescription("The user to greet")
        .setRequired(true),
    )
  },
  run: async (interaction) => {
    const user = interaction.options.getString("user", true)
    await interaction.reply(`Hello, ${user}!`)
  },
})
```

### Command Types

bot.ts provides TypeScript types to ensure type safety in your commands:

```typescript
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "server-only",
  description: "A guild-only command",
  guildOnly: true,
  run: async (interaction) => {
    // TypeScript knows this is a guild interaction
    await interaction.reply(`This server is: ${interaction.guild.name}`)
  },
})
```

### Registering Commands

Slash commands are automatically registered when your bot starts. For guild-specific commands, they are instantly available. For global commands, they may take up to an hour to propagate across Discord. If you set the `BOT_GUILD` environment variable, the slash commands are registered to that guild only.

### Best Practices

1. Keep command names short and descriptive
2. Use clear descriptions that explain what the command does
3. Group related functionality using subcommands
4. Return or await all async calls in your `run` function for error handling
5. Add appropriate permission checks for sensitive commands

### Advanced Usage

For more complex commands, you can use subcommands and groups:

```typescript
import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "settings",
  description: "Manage server settings",
  build(builder) {
    builder.addSubcommandGroup((group) =>
      group
        .setName("notifications")
        .setDescription("Manage notification settings")
        .addSubcommand((subcommand) =>
          subcommand.setName("enable").setDescription("Enable notifications"),
        )
        .addSubcommand((subcommand) =>
          subcommand.setName("disable").setDescription("Disable notifications"),
        ),
    )
  },
  run: async (interaction) => {
    const group = interaction.options.getSubcommandGroup()
    const subcommand = interaction.options.getSubcommand()

    // Handle the different subcommands
    if (group === "notifications") {
      if (subcommand === "enable") {
        // Handle enable notifications
      } else if (subcommand === "disable") {
        // Handle disable notifications
      }
    }
  },
})
```
