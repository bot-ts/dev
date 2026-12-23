# @ghom/bot.ts-dashboard

Optional local web dashboard of [bot.ts](https://github.com/bot-ts/dev) bots: overview and metrics, usage stats, live logs, feature flags, caches, guilds, bot profile, modules, database browser and AI assisted modifications through bot.ts cloud.

The published package only contains the static build (`out/`) and has no runtime dependency.

## How a bot serves it

Install the package in your bot and enable the dashboard in `src/config.ts`:

```ts
dashboard: {
  enabled: true,
  port: 3170,
}
```

The bot serves `out/` and the REST API (`/api`) on the same origin, then prints a URL such as `http://127.0.0.1:3170/?token=...` in its logs. The token is exchanged for an HttpOnly session cookie and removed from the URL. Set `DASHBOARD_SECRET` to keep the same token across restarts.

The dashboard is meant for local use by the bot owner. Do not expose it publicly.

## Development with the mock API

Run each command in its own terminal, from this directory:

```sh
MOCK_APP_URL=http://localhost:3000 bun run dev:mock
NEXT_PUBLIC_API_BASE=http://localhost:3171 bun run dev
```

Open `http://localhost:3000/?token=mock-token`. Use `localhost` for both so the session cookie stays same-site.

| Variable | Default | Effect |
|---|---|---|
| `MOCK_PORT` | `3171` | port of the mock API |
| `MOCK_TOKEN` | `mock-token` | login token |
| `MOCK_APP_URL` | same origin | where the faked SaaS link redirects back to |
| `MOCK_SAAS` | enabled | `0` makes `/api/saas/status` answer 404 |

A prompt containing `pay` goes through the payment required (402) path.

To try the static build behind the same origin as the API:

```sh
bun run build
bun run dev:mock
bun run preview # http://127.0.0.1:3170/?token=mock-token
```

## Build and checks

```sh
bun run build   # static export into out/
bun run check   # biome + tsc
bun run format
```

Leave `NEXT_PUBLIC_API_BASE` unset for the published build. The wire types of the API are in [`lib/types.ts`](lib/types.ts).
