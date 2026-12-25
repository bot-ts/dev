<div align="center">
  <div class="title"></div>
  <div class="banner">
    <a href="https://bot-ts.ghom.fr/docs">
      <img src="https://raw.githubusercontent.com/bot-ts/.github/main/profile/banner.png" alt="bot.ts banner"/>
    </a>
  </div>
  <div>
    <a href="https://discord.gg/3vC2XWK"><img src="https://img.shields.io/discord/507389389098188820?color=7289da&logo=discord&logoColor=white" alt="Discord server" /></a>
    <a href="https://www.npmjs.com/package/@ghom/bot.ts-cli"><img src="https://img.shields.io/npm/v/@ghom/bot.ts-cli.svg?label=CLI&maxAge=3600" alt="CLI version" /></a>
    <a href="https://www.npmjs.com/package/@ghom/bot.ts-cli"><img src="https://img.shields.io/npm/dm/@ghom/bot.ts-cli.svg?maxAge=3600" alt="CLI downloads" /></a>
    <a href="https://github.com/bot-ts/dev/actions/workflows/ci.yml"><img src="https://github.com/bot-ts/dev/actions/workflows/ci.yml/badge.svg?branch=master" alt="Tests" /></a>
    <a href="https://www.npmjs.com/package/discord.js"><img src="https://img.shields.io/npm/v/discord.js?label=discord.js" alt="Discord.js version" /></a>
    <a href="https://biomejs.dev"><img alt="Static Badge" src="https://img.shields.io/badge/Formatted_with-Biome-60a5fa?style=flat&logo=biome"></a>
    <a href="https://github.com/bot-ts/dev"><img alt="Github stars" src="https://img.shields.io/github/stars/bot-ts/dev?color=black&logo=github"></a>
  </div>
</div>

<br/>

## What is bot.ts?

**bot.ts** is a framework for [discord.js](https://discord.js.org/#/) designed in TypeScript for use in TypeScript. This framework includes all the features you need, here is a list:

- **Package Manager Agnostic**: Compatible with [npm](https://www.npmjs.com), [yarn](https://yarnpkg.com), [pnpm](https://pnpm.io) and more.
- **Multi-Runtime Support**: Fully compatible with [Node.js](https://nodejs.org), [Bun](https://bun.sh), and [Deno](https://deno.land).
- **File Handling**: Robust file handling using [@ghom/handler](https://www.npmjs.com/package/@ghom/handler).
- **CLI File Generation**: Easy and powerful file generation using [@ghom/bot.ts-cli](https://www.npmjs.com/package/@ghom/bot.ts-cli).
- **Node Aliases**: Simplify module resolution with useful path aliases using [Node.js 'imports'](https://nodejs.org/api/packages.html#packages_imports).
- **Shell Arguments**: Handle type-safe shell arguments on textual commands using [Yargs](http://yargs.js.org/).
- **Predefined Commands & Listeners**: Ready-to-use owner-only [commands](https://github.com/bot-ts/dev/blob/master/apps/framework/src/commands) and system [listeners](https://github.com/bot-ts/dev/blob/master/apps/framework/src/listeners).
- **Advanced Scripts**: Configured advanced dev tools in [package.json's scripts and CLI](https://bot-ts.ghom.fr/docs/command-line/overview).
- **Database**: A built-in [Knex](http://knexjs.org/)-based ORM compatible with PostgreSQL, Mysql and SQLite: [@ghom/orm](https://www.npmjs.com/package/@ghom/orm).
- **Pagination**: Efficient pagination in the [help command](https://github.com/bot-ts/dev/blob/master/apps/framework/src/commands/help.native.ts#L35).
- **Fastest Experience**: Build fast with [Rollup](https://rollupjs.org) and lint fast with [Biome](https://biomejs.dev).
- **TypeScript Checks**: Generated CI/CD using [GitHub Actions](https://github.com/bot-ts/dev/blob/master/.github/workflows/ci.yml).
- **Nice Logging**: Beautiful console logging using [@ghom/logger](https://www.npmjs.com/package/@ghom/logger).
- **Framework Updates**: Stay up to date with the integrated [updater](https://github.com/bot-ts/dev/blob/master/apps/framework/scripts/update-framework.js).
- **Docker**: Run with [Docker](https://www.docker.com) via [Dockerfile](https://github.com/bot-ts/dev/blob/master/apps/framework/Dockerfile) or [compose.yml](https://github.com/bot-ts/dev/blob/master/apps/framework/docker-compose.yml).
- **Data Caching**: Reduce database and API requests with built-in caching.
- **Local Dashboard**: Monitor and manage your bot from a secured [web interface](https://bot-ts.ghom.fr/docs/usage/dashboard).
- **Feature Flags**: [Disable elements](https://bot-ts.ghom.fr/docs/usage/feature-flags) globally or per guild, without restarting.
- **bot.ts cloud**: [Create and modify bots from a prompt](https://bot-ts.ghom.fr/app) (optional, paid).

## Monorepo

| Path | Content |
| ---- | ------- |
| [`apps/framework`](apps/framework) | Project template copied by `bot new` |
| [`apps/website`](apps/website) | [bot-ts.ghom.fr](https://bot-ts.ghom.fr): landing page, documentation and bot.ts cloud |
| [`apps/admin`](apps/admin) | Static local dashboard (`@ghom/bot.ts-dashboard`) |
| [`apps/docs`](apps/docs) | Documentation sources |
| [`packages/core`](packages/core) | Core of the framework (`@ghom/bot.ts-core`) |
| [`packages/cli`](packages/cli) | CLI and programmatic API (`@ghom/bot.ts-cli`) |
| [`packages`](packages) | `orm`, `query`, `logger`, `handler`, `event-emitter` and official modules |

### Releasing

Bump the `version` of the packages to release, then push to `master`. The [Release workflow](.github/workflows/release.yml) builds and publishes, in dependency order, every public package whose version is not on npm yet (`workspace:*` ranges are replaced by real versions). It authenticates with npm trusted publishing, or with the `NPM_TOKEN` repository secret when set.

```bash
bun run release:list
```

```bash
bun run release --dry-run
```

In the monorepo, packages expose `src` as types, so nothing has to be built during development. The release script points the types to `dist` in the published packages only. When the dependencies of `apps/framework` or the version of a `@ghom/*` package change, regenerate the lockfiles shipped with the template. The `@ghom/*` versions must already be on npm, and every package manager of `compatibility.json` must be installed (`bun lockfiles deno` runs a single one):

```bash
bun lockfiles
```

To test the packages outside the monorepo, write them to `pack/`:

```bash
bun run release --pack
```

```bash
bun run release
```

## What's next?

- Data caching improvements
- Make the textual command system optional
- Publish the CLI as a JSR package

## Why using bot.ts?

Modern, intuitive, and easy to use. Choosing **Bot.ts** is choosing control.

* You can edit all the files of your project: the core is a small package, and native files can be overridden.
* All is already configured.
* I recommend it for learning TypeScript.
* It is up to date with all technologies.

## Hello World

![bot.ts hello world](https://media.githubusercontent.com/media/bot-ts/docs/refs/heads/master/.gitbook/assets/bot.ts-helloworld.webp)

## Annexes

* [GitHub](https://github.com/bot-ts/dev) - Come contribute 🩵
* [Documentation](https://bot-ts.ghom.fr/docs) 🤓
* [Package](https://www.npmjs.com/package/@ghom/bot.ts-cli) of CLI on NPM
* [Discord](https://discord.gg/kYxDWWQJ8q) to track the progress of the project.
* [Community](https://discord.gg/3vC2XWK) - Les Laboratoires JS

## Funding

<a href="https://www.buymeacoffee.com/ghom" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/default-orange.png" alt="Buy Me A Coffee" height="41" width="174">
</a>
