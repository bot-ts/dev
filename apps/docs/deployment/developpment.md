---
description: How to develop with bot.ts?
---

# Development

This page explains how to configure your local environment for developing with bot.ts.

## Local configuration

### Creating the .env file

Copy the `.template.env` file to `.env` at the root of your project:

```bash
cp .template.env .env
```

Then fill in the required values.

## Environment variables

### Required variables

| Variable | Description | Example |
|----------|-------------|---------|
| `BOT_TOKEN` | Your Discord bot token. Found in the [Discord Developer Portal](https://discord.com/developers/applications) under the "Bot" tab. | `"MTIzNDU2Nzg5MDEy..."` |
| `BOT_PREFIX` | The prefix used for text commands. | `"!"` |
| `BOT_OWNER` | Your Discord user ID. | `"123456789012345678"` |
| `BOT_ID` | Your bot's application ID. Found in the Developer Portal under "General Information". | `"123456789012345678"` |
| `BOT_NAME` | The name of your bot. | `"my-discord-bot"` |
| `BOT_MODE` | The current running mode. | `"development"` |
| `RUNTIME` | The JavaScript runtime to use. | `"bun"` |
| `PACKAGE_MANAGER` | The package manager to use. | `"bun"` |

### BOT_MODE values

| Mode         | Description |
|--------------|-------------|
| `factory`    | Reserved for framework developers, mainly for open source contributors and the lead developer (GhomKrosmonaute). If you are developing a bot, you should usually choose `development` mode instead. |
| `test`       | Used for running tests. Skips some validations. |
| `development`| Development mode with verbose logging. |
| `production` | Production mode with optimized settings. |

### RUNTIME values

| Runtime | Description |
|---------|-------------|
| `node` | Node.js runtime (>=22.22) |
| `bun` | Bun runtime |
| `deno` | Deno runtime |

### PACKAGE_MANAGER values

| Package Manager | Description |
|-----------------|-------------|
| `npm` | Node Package Manager |
| `yarn` | Yarn package manager |
| `pnpm` | pnpm package manager |
| `bun` | Bun package manager |
| `deno` | Deno package manager |

### Optional variables

| Variable | Description | Example |
|----------|-------------|---------|
| `BOT_GUILD` | Discord guild ID. If set, slash commands are registered to this guild only. | `"123456789012345678"` |
| `BOT_LOCALE` | Day.js locale for date formatting. Must be a valid Day.js locale key. | `"en"`, `"fr"`, `"de"` |
| `BOT_TIMEZONE` | IANA timezone for date/time operations. | `"Europe/Paris"`, `"America/New_York"` |
| `DASHBOARD_SECRET` | Fixed access token of the [dashboard](../usage/dashboard.md). | a long random string |

### Database variables (optional)

If you want to use the database feature, configure these variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host address. | `"localhost"` |
| `DB_PORT` | Database port number (0-65535). | `5432` |
| `DB_USER` | Database username. | - |
| `DB_PASSWORD` | Database password. | - |
| `DB_DATABASE` | Database name. | - |

{% hint style="info" %}
You should configure the database using the CLI: `bot config database`
{% endhint %}

## Example .env file

```env
# Required
BOT_TOKEN="your-bot-token-here"
BOT_PREFIX="!"
BOT_OWNER="123456789012345678"
BOT_ID="123456789012345678"
BOT_NAME="my-bot"
BOT_MODE="development"
RUNTIME="bun"
PACKAGE_MANAGER="bun"

# Optional - Development guild (for instant slash command updates)
BOT_GUILD="123456789012345678"

# Optional - Localization
BOT_LOCALE="en"
BOT_TIMEZONE="Europe/Paris"

# Optional - Database (PostgreSQL)
DB_HOST="localhost"
DB_PORT=5432
DB_USER="postgres"
DB_PASSWORD="your-password"
DB_DATABASE="my_bot_db"
```

## Custom environment variables

Extend `envSchema` in `src/config.ts` (zod 4), as described in [Configuration](../configuration.md#custom-environment-variables). Your variables are then typed on `env`, imported from `#core/env`.

## Development workflow

### Starting the bot in development mode

{% tabs %}
{% tab title="npm" %}

```bash
npm run start
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn start
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm start
```

{% endtab %}
{% tab title="bun" %}

```bash
bun run start
```

{% endtab %}
{% endtabs %}

### Restart on changes

With Bun or Deno, the [watch](../command-line/watch.md) script restarts the bot when a file changes. With `BOT_MODE=development`, commands, slash commands, listeners, buttons and crons are also hot reloaded.

{% tabs %}
{% tab title="npm" %}

```bash
npm run watch
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn watch
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm watch
```

{% endtab %}
{% tab title="bun" %}

```bash
bun run watch
```

{% endtab %}
{% endtabs %}

### Testing

The [test](../command-line/test.md) script formats the code, checks the types and boots the bot in test mode.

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
