---
description: Run your bot.
---

# Start

## Usage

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

The script depends on your runtime: with Node.js it builds then runs `dist/index.js`, with Bun it runs `bun run src/index.ts`, and with Deno `deno -A src/index.ts`.

## Just start

To start an already built project without building it again:

```bash
node .
```
