---
description: Restart the bot when a source file changes.
---

# Watch

## Usage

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

The script depends on the **runtime** of your project (`RUNTIME` in `.env`):

| Runtime | Script |
| ------- | ------ |
| `bun` | `bun run --watch src/index.ts` |
| `deno` | `deno -A --watch src/index.ts` |
| `node` | Not supported: the script only prints a message and exits with an error |

Besides the restart, when `BOT_MODE=development` the commands, slash commands, listeners, buttons and cron jobs are hot reloaded.
