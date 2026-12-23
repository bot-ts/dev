---
description: Deploy your bot on a server.
---

# Production

Set `BOT_MODE=production` in the `.env` of your server. Leave `BOT_GUILD` empty to deploy the slash commands globally.

## Deployment with pm2

Clone your repository on the server, install the dependencies, then build:

{% tabs %}
{% tab title="npm" %}

```bash
npm install
npm run build
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn install
yarn build
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm install
pnpm build
```

{% endtab %}
{% tab title="bun" %}

```bash
bun install
bun run build
```

{% endtab %}
{% endtabs %}

Start the built bot with PM2, from the root of the project (the core finds your files from the working directory):

```bash
pm2 start ./dist/index.js --name my-new-bot
```

With Bun, you can run the sources directly: `pm2 start "bun run src/index.ts" --name my-new-bot`.

## Dependency optimization

The [final](../command-line/final.md) script reinstalls only the production dependencies, then builds.

## Docker

See [Docker](../command-line/docker.md).

## Dashboard

Do not expose the [dashboard](../usage/dashboard.md) publicly: use an SSH tunnel to reach it on a server.
