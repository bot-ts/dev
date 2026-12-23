---
description: Check the code with Biome, without modifying it.
---

# Lint

Linting is done by [Biome](https://biomejs.dev), through the `check` script, which also verifies the TypeScript types.

## Usage

{% tabs %}
{% tab title="npm" %}

```bash
npm run check
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn check
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm check
```

{% endtab %}
{% tab title="bun" %}

```bash
bun run check
```

{% endtab %}
{% endtabs %}

To fix what can be fixed automatically, use the [format](format.md) script. The `ci` script runs Biome in continuous integration mode.
