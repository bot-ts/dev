---
description: >-
  To install bot.ts, please read these instructions very carefully
---

# Installation

## Prerequisites

First, you need to make sure that you have an environment compatible with bot.ts.

One of these runtimes:

- Node.js `>=22.22.0` (discord.js 14.28.1 itself only requires Node.js >=18)
- Deno `^=2.1.1`
- Bun `^=1.1.36` (recommended)

If you use Node.js, one of these package managers:

- npm `>=10`
- Yarn `>=1.22.22`
- pnpm `>=9.14.2`

Else, you can use the built-in package manager of Deno or Bun.

## Install the CLI

To install bot.ts, you can install the CLI globally.

{% tabs %}
{% tab title="npm" %}

```bash
npm install -g @ghom/bot.ts-cli@latest
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn global add @ghom/bot.ts-cli@latest
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm add -g @ghom/bot.ts-cli@latest
```

{% endtab %}
{% tab title="bun" %}

```bash
bun add -g @ghom/bot.ts-cli@latest
```

{% endtab %}
{% endtabs %}

Then run the following command and let yourself be guided.

```bash
bot new

# or without installing the CLI globally
npx @ghom/bot.ts-cli new
pnpx @ghom/bot.ts-cli new
bunx @ghom/bot.ts-cli new
yarn dlx @ghom/bot.ts-cli new
```

{% hint style="warning" %}
**The token is requested as part of the framework configuration;** you can view the code handling your token by clicking [here](https://github.com/bot-ts/dev/blob/master/packages/cli/src/cmd/new.ts).
{% endhint %}

{% hint style="info" %}
The connection data to your database are all editable in the `.env` file once the project is generated.
{% endhint %}

## Next steps

You can now do the following command to go to the root of your project!

```bash
cd "bot-name"
```

Then explore the [CLI](command-line/overview.md), enable the [dashboard](usage/dashboard.md), or let [bot.ts cloud](usage/cloud.md) write the first version of your bot.
