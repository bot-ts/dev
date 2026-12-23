---
description: An optional, local web dashboard served by your bot to monitor and manage it.
---

# Dashboard

The dashboard is a web interface served by your bot process. It shows metrics and logs, toggles your elements, manages guilds, the bot profile and modules, browses the database, and can ask [bot.ts cloud](cloud.md) to modify the code. It is **disabled by default**.

## Enable it

In `src/config.ts`:

```typescript
export const config = new Config({
  // ...
  dashboard: { enabled: true },
})
```

| Option            | Default                     | Description                                                       |
| ----------------- | --------------------------- | ----------------------------------------------------------------- |
| `enabled`         | `false`                     | Start the dashboard with the bot                                  |
| `port`            | `3170`                      | Listening port                                                    |
| `host`            | `"127.0.0.1"`               | Listening address. A non loopback address requires `allowRemote`  |
| `allowRemote`     | `false`                     | Allow a non loopback host and accept any `Host` header            |
| `saas.enabled`    | `true`                      | Show the **AI Modify** page and the link with bot.ts cloud        |
| `saas.url`        | `"https://bot-ts.ghom.fr"` | Address of the cloud service                                      |
| `modules.install` | `true`                      | Allow installing and removing modules from the dashboard          |

{% hint style="info" %}
If you provide `saas`, its `enabled` field is required: `saas: { enabled: false }`.
{% endhint %}

The interface is the `@ghom/bot.ts-dashboard` package, listed in the `optionalDependencies` of the project template. If it is missing, add it:

{% tabs %}
{% tab title="npm" %}

```bash
npm install @ghom/bot.ts-dashboard
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn add @ghom/bot.ts-dashboard
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm add @ghom/bot.ts-dashboard
```

{% endtab %}
{% tab title="bun" %}

```bash
bun add @ghom/bot.ts-dashboard
```

{% endtab %}
{% endtabs %}

Without it, the bot still serves the API and a page explaining what to install.

{% hint style="info" %}
The dashboard is started by `await app.startDashboard()` in `src/index.ts`, before the login. If your project was created before version 10, add that line (see [Migrate to v10](../migrate-to-v10.md)).
{% endhint %}

## Open it

Start your bot. The console prints the address, with a random access token:

```
dashboard http://127.0.0.1:3170/?token=...
```

Open this URL. The token is exchanged for a session cookie and removed from the address bar. A new token is generated at each start.

To keep the same token, set `DASHBOARD_SECRET` in your `.env`. The console then prints the address without a token, and you paste the secret on the login page.

## Pages

| Page | What you can do |
| ---- | --------------- |
| **Overview** | Status, uptime, ping, guilds, users, memory and CPU, with charts of CPU, memory, ping, commands and events over 1 hour, 24 hours or 7 days. Samples are taken every 30 seconds and kept in memory. |
| **Stats** | Uses, errors and last use of each command, slash command, listener, button and cron. With a database, the counters are saved in the `botts_usage` table every minute. |
| **Logs** | The last 1000 lines of the logger, updated live. |
| **Elements** | Enable or disable elements, globally or per guild (see [Feature flags](feature-flags.md)), run a cron job now, and reload the elements (development mode only). |
| **Caches** | Sizes of the discord.js and ORM caches. |
| **Guilds** | List the guilds of the bot, their permissions and join date, and leave a guild. |
| **Bot profile** | Change the username, avatar, status and activity. Discord rate limits username changes heavily. |
| **Modules** | Install a [module](modules.md) by its npm package name, or remove one. This runs the CLI with your package manager. |
| **Database** | Browse your [tables](use-database.md) with pagination and sorting, edit or delete a row. A table without a primary key is read only, and no raw SQL can be run. |
| **AI Modify** | Describe a change, review the diff, apply it. See [bot.ts cloud](cloud.md#modify-from-the-local-dashboard). |

## Security

The dashboard is meant to be used by the bot owner, on the machine which runs the bot.

- It listens on `127.0.0.1` only. A non loopback `host` is refused unless `allowRemote` is `true`.
- Requests whose `Host` header is not local are rejected (protection against DNS rebinding), as are cross-origin writes.
- Access requires the token or `DASHBOARD_SECRET`. After 5 failed attempts from an address in one minute, further attempts are refused.
- The session is an `HttpOnly`, `SameSite=Strict` cookie, valid 12 hours and lost when the bot restarts.
- Every write request must send the CSRF token of the session in the `X-Botts-CSRF` header.
- The token is printed on the console only, never in the dashboard logs, and known secrets are masked in the log viewer.
- Local data (cloud tokens, feature flags without database) is stored in `.botts/`, which the project template ignores with git. Never commit it.

{% hint style="danger" %}
`allowRemote` exposes an administration interface, over plain HTTP, to everyone who can reach the port. Prefer an SSH tunnel: `ssh -L 3170:127.0.0.1:3170 user@your-server`, then open the printed URL on your computer. If you really must expose it (for example inside a container, where the host has to be `"0.0.0.0"`), publish the port on the loopback of the host machine only, or put it behind an HTTPS reverse proxy with its own access control.

Linking a bot to [bot.ts cloud](cloud.md) only works from a dashboard opened on `127.0.0.1` or `localhost`; the SSH tunnel above is enough.
{% endhint %}
