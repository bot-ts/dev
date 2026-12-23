---
description: The bot.ts core files updater command.
---

# Update

{% hint style="danger" %}
**This script overwrite your files**, please read the entierty of this page before using this script!
{% endhint %}

## Usage

{% tabs %}
{% tab title="npm" %}

```bash
npm run update
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn update
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm update
```

{% endtab %}
{% tab title="bun" %}

```bash
bun run update
```

{% endtab %}
{% endtabs %}

{% hint style="info" %}
The core of the framework is the `@ghom/bot.ts-core` package: you update it like any dependency, through its version in `package.json`. This script updates the files copied in your project.
{% endhint %}

## Which files are updated?

The files matching `src/**/*.native.ts`, `src/index.ts`, `src/index.test.ts`, the templates and scripts, and the project files such as `tsconfig.json`, `compatibility.json`, `biome.json`, `rollup.config.mjs`, `Dockerfile`, `docker-compose.yml`, `.gitignore`, `.gitattributes` and `.template.env`. The `src/core/database.ts` file is regenerated from the database template. `src/config.ts` and `src/types.ts` are only created if they are missing. Dependencies and scripts of `package.json` are updated too.

## Customize a native file and keep it during an update

Remove the `.native` part of the file name before editing it (`eval.native.ts` becomes `eval.ts`): the updater does not replace it.
