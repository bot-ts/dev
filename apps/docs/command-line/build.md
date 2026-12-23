---
description: The Rollup-based TypeScript builder.
---

# Build

{% hint style="warning" %}
The build does not check the types. Use the [test script](test.md) before deploying. The core package stays outside of the bundle and is resolved at runtime.
{% endhint %}

## Usage

{% tabs %}
{% tab title="npm" %}

```bash
npm run build
```

{% endtab %}

{% tab title="Yarn" %}

```bash
yarn build
```

{% endtab %}

{% tab title="pnpm" %}

```bash
pnpm build
```

{% endtab %}

{% tab title="Bun" %}

```bash
bun run build
```

{% endtab %}

{% endtabs %}
