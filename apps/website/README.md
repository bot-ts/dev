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
| `/app/**` | SaaS, requires a session | dynamic |
| `/api/auth/*` | Auth.js handlers | dynamic |
| `/sitemap.xml`, `/robots.txt` | SEO | static |

`proxy.ts` redirects visitors without a session cookie from `/app/**` to `/signin` and keeps the requested URL. Pages must still call `requireUser()` (`lib/session.ts`), which verifies the session. Routes under `/app/api/**` are not covered by the proxy and have to authenticate requests themselves.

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
| `bun run format` | Format with Biome |

## Deploy on Vercel with Neon

1. Create a [Neon](https://neon.tech) project. Use the pooled connection string for `DATABASE_URL` and the direct one for `DIRECT_URL`.
2. Import the repository in Vercel and set **Root Directory** to `apps/website`. Keep "Include files outside the root directory" enabled: the build reads `apps/docs`.
3. `vercel.json` sets the install command (`cd ../.. && bun install`) and the build command (`bun run build`, which runs `prisma generate && next build`).
4. Add the variables of `.env.example` to the project.
5. Apply the migrations to the Neon database: `bun run db:migrate` (with `DIRECT_URL` set), and again after each new migration.
6. Add the domain `bot-ts.ghom.fr` in the project settings, then create a `CNAME` record `bot-ts` pointing to the target given by Vercel.
7. Create the OAuth applications with the redirect URLs `https://bot-ts.ghom.fr/api/auth/callback/discord` and `https://bot-ts.ghom.fr/api/auth/callback/github`.
