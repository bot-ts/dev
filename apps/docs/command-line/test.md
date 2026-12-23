---
description: Format, type check and boot test.
---

# Test

## Usage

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

The script formats your files, checks the TypeScript types, then boots the bot in `test` mode without logging in to Discord (`src/index.test.ts`). It also tells you if a framework update is available.

{% hint style="info" %}
With Bun, use `bun run test`: `bun test` starts the test runner of Bun instead.
{% endhint %}
