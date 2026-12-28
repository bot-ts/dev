# @ghom/bot.ts-website

The website of [bot.ts](https://github.com/bot-ts/dev), deployed at <https://bot-ts.ghom.fr>: landing page, documentation and SaaS (create bots from a prompt). Built with Next.js (App Router), Tailwind, Auth.js, Prisma and Postgres.

## Routes

| Route | Description | Rendering |
| --- | --- | --- |
| `/` | Landing page | static |
| `/docs/**` | Documentation, built from `apps/docs/**/*.md` | static |
| `/docs-search.json` | Search index (Ctrl+K) | static |
| `/docs-assets/*` | Images of `apps/docs/.gitbook/assets` | static |
| `/signin` | Discord and GitHub sign in | dynamic |
| `/app` | Your bots and the "new bot" prompt | dynamic |
| `/app/bots/[id]` | Files, revisions, modification prompt, zip, GitHub push | dynamic |
| `/app/jobs/[id]` | Progress of a generation | dynamic |
| `/app/billing`, `/app/account` | Plan, usage, payments, linked providers and dashboards | dynamic |
| `/app/admin` | Read only dashboard of the publisher, see below | dynamic |
| `/app/connect` | Consent page of the local dashboard (OAuth, PKCE) | dynamic |
| `/app/api/**` | SaaS API, see below | dynamic |
| `/api/auth/*` | Auth.js handlers | dynamic |
| `/sitemap.xml`, `/robots.txt` | SEO | static |

`proxy.ts` redirects visitors without a session cookie from `/app/**` to `/signin` and keeps the requested URL. Pages must still call `requireUser()` (`lib/session.ts`), which verifies the session. Routes under `/app/api/**` are not covered by the proxy and have to authenticate requests themselves.

## SaaS

### Pricing

Without subscription, creating a bot costs 1 € and each modification 1 €. **Pro** (5 € per month) includes 10 bot creations per billing period and 10 modifications per bot and per period, then 1 € per action. The rules live in `lib/billing/quota.ts`. Only jobs covered by the subscription consume the quota, failed ones give their slot back (the first 10 of the period), and deleting a bot does not. A paid job which failed can be retried for free 3 times, unless Stripe says it was refunded or contested.

### Generation pipeline

1. A job is created, `queued` when covered, else `awaiting_payment` with a Stripe Checkout session which the webhook turns into `queued`. `checkoutUrl` is the page of the job: the buyer first gives up the right of withdrawal there (`Job.consentAt`), then goes to Stripe. The webhook copies this consent to the payment and emails the confirmation of the order.
2. `POST /app/api/jobs/[id]/run` (header `x-jobs-secret`) answers at once and runs the job after the response, for up to 800 s (`maxDuration`, check the limit of your Vercel plan). Polling the job triggers it again if the first call was lost.
3. The model plans the bot (structured output), `@ghom/bot.ts-cli` scaffolds it from `apps/framework`, the model fills each file (3 at a time), and every file is parsed and its imports checked, with one repair round (`lib/generation`). The files written are then formatted with Prettier in the style of the template, Biome not being available in the functions.
4. Files are stored in Postgres with one revision per job. Token usage is recorded on the job.

`lib/ai/client.ts` is the interface of the model. `lib/ai/gateway.ts` implements it with the [Vercel AI Gateway](https://vercel.com/docs/ai-gateway), which deployments reach with their OIDC token. The default model (`AI_MODEL`) and its fallback are covered by the Vercel Token Pass: once its allowance is used up, requests are billed to the AI Gateway credits, or fail when there are none. `lib/ai/fake.ts` is used by the tests and by `AI_FAKE=1`, which runs the whole flow locally without an API key (refused when `NODE_ENV=production`).

The function bundle of these routes includes the template, listed in `next.config.ts`. Keep these globs narrow: a broad one follows the `node_modules` links of the monorepo and traces hundreds of megabytes.

### API

Routes accept the website session (with a same origin check on writes) or, where noted, the Bearer token of a local dashboard, which only gives access to its bot.

| Route | Auth | Description |
| --- | --- | --- |
| `POST /app/api/jobs` | session | Create or modify a bot: `202 {jobId}` or `402 {jobId, checkoutUrl}` |
| `GET /app/api/jobs/:id` | session, Bearer | `{status, progress, error, result}`, `result.files` and `result.deleted` for modifications |
| `POST /app/api/jobs/:id/retry` | session, Bearer | Run again a failed paid job |
| `POST /app/api/jobs/:id/run` | `JOBS_SECRET` | Internal |
| `POST /app/api/bots/:id/modifications` | session, Bearer | `{prompt, files?}`, the files (2 MB max) replace the stored sources |
| `GET /app/api/bots/:id/status` | session, Bearer | `{account: {name}, botId, quota}` |
| `GET /app/api/bots/:id/zip` | session, Bearer | Download the project |
| `POST /app/api/bots/:id/github` | session | `{repo, private?, overwrite?}` |
| `POST /app/api/oauth/token` | PKCE code or refresh token | JSON or form encoded |
| `POST /app/api/stripe/webhook` | Stripe signature | Idempotent by event id |

The push to GitHub leaves out `.env` and `.github/workflows` (which would need the `workflow` scope). Discord tokens are refused in prompts and imported files.

## Admin dashboard

`/app/admin` shows the state of the service, the revenue, the audience and the data. Only the accounts of `ADMIN_ACCOUNTS` can open it, anyone else gets a 404.

It is read only: no action nor API route, its queries run in a `READ ONLY` transaction of Postgres (`lib/admin/report.ts`) and it only lists objects of Stripe (`lib/admin/revenue.ts`). The revenue comes from Stripe, which knows the fees and the refunds made by hand, not from the `Payment` table.

The audience is counted by the site itself: `VisitCounter` calls `POST /api/visit`, which adds one to daily totals (`SiteStat`) for the known public pages. No cookie, no identifier, and robots are ignored.

## Stripe

1. Create the products, the prices and the webhook endpoint, and copy the printed variables:

   ```bash
   STRIPE_SECRET_KEY=sk_test_... SITE_URL=https://<site> bun scripts/stripe-setup.ts
   ```

2. Locally, leave `SITE_URL` out and forward the events: `stripe listen --forward-to localhost:3000/app/api/stripe/webhook`.
3. Activate the [customer portal](https://dashboard.stripe.com/settings/billing/portal).

The test and live modes have separate keys, prices, webhooks and portals: go live by running the script with the live key, then replacing the five `STRIPE_*` variables together. The customers created in test mode are created again on their next payment.

## Documentation rendering

`apps/docs/SUMMARY.md` drives the sidebar, the page order and the list of generated pages: a markdown file absent from it is not published. `README.md` files are served at their folder URL.

The GitBook blocks `hint`, `tabs`/`tab`, `code` and `content-ref` are supported, as well as the `description` front matter and relative links between pages. Images stored with git LFS are not served.

## Environment

Every variable is documented in [`.env.example`](.env.example). Copy it to `.env.local`.

## Local development

```bash
# from the monorepo root
bun install

docker run --name botts-db -e POSTGRES_PASSWORD=botts -e POSTGRES_DB=botts -p 5432:5432 -d postgres:17

cd apps/website
cp .env.example .env.local
# set DATABASE_URL and DIRECT_URL to postgresql://postgres:botts@localhost:5432/botts
# set AUTH_SECRET and the OAuth credentials
bun run db:migrate
bun run dev
```

The landing page and the documentation work without any database.

OAuth applications for local development use `http://localhost:3000/api/auth/callback/discord` and `http://localhost:3000/api/auth/callback/github` as redirect URLs.

## Database

Prisma 7: the connection URL of the CLI is configured in `prisma.config.ts` (`DIRECT_URL`), the application connects with `DATABASE_URL` through `@prisma/adapter-pg` (`lib/prisma.ts`). The client is generated in `lib/generated/prisma` (not committed).

```bash
bunx prisma migrate dev --name <name> # create a migration
bun run db:migrate                    # apply the migrations
```

## Scripts

| Script | Description |
| --- | --- |
| `bun run dev` | Development server |
| `bun run build` | Generate the Prisma client and build |
| `bun run start` | Serve the build |
| `bun run check` | Biome and TypeScript |
| `bun run test` | Unit tests, with an in memory Postgres (PGlite) |
| `bun run test:e2e` | End-to-end tests with Playwright, see below |
| `bun run format` | Format with Biome |

## End-to-end tests

```bash
bunx playwright install chromium
bun run test:e2e
bun run test:e2e launch --headed
```

`e2e/run.ts` starts a throwaway Postgres with Docker, or uses the empty local database of `E2E_DATABASE_URL`. Discord, GitHub and Stripe are replaced by local servers (`e2e/support`) and the model by `AI_FAKE=1`: no account nor key is needed and nothing leaves the machine. The HTML report is in `e2e/report`.

## Deploy on Vercel with Neon

1. Create the [Neon](https://neon.tech) database from the Storage tab of the Vercel project, in the region of the functions. It sets `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct). With a database created elsewhere, set `DATABASE_URL` and `DIRECT_URL`.
2. Import the repository in Vercel and set **Root Directory** to `apps/website`. Keep "Include files outside the root directory" enabled: the build reads `apps/docs`.
3. `vercel.json` sets the install command (`cd ../.. && bun install`) and the build command (`bun run build:vercel`): production deployments first apply the pending migrations, then every deployment builds `@ghom/bot.ts-cli` (its `bin/` is not committed), the Prisma client and the site.
4. Add the variables of `.env.example` to the project (not `AI_FAKE`). If deployment protection is enabled, the URL of `NEXT_PUBLIC_SITE_URL` must be reachable by the app itself.
5. The functions running the generations last up to 800 s, which requires the Pro plan.
6. Add the domain `bot-ts.ghom.fr` in the project settings, then create a `CNAME` record `bot-ts` pointing to the target given by Vercel.
7. Create the OAuth applications with the redirect URLs `https://bot-ts.ghom.fr/api/auth/callback/discord` and `https://bot-ts.ghom.fr/api/auth/callback/github`.
