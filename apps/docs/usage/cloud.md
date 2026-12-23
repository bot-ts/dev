---
description: Create and modify bots from a prompt on bot-ts.ghom.fr.
---

# bot.ts cloud

[bot-ts.ghom.fr/app](https://bot-ts.ghom.fr/app) generates a complete bot.ts project from a description, and applies changes you describe. The framework, the CLI and the local dashboard stay free and open source: only the generations are paid.

## Create a bot from a prompt

1. Sign in with Discord or GitHub.
2. Describe your bot.
3. The service plans the elements (commands, slash commands, listeners, buttons, cron jobs, tables, namespaces), scaffolds them with the [CLI](../command-line/programmatic-api.md), then writes their code.
4. Get the project: **download a zip**, or **push it to a GitHub repository** (GitHub sign-in with access to your repositories). `.env` files and GitHub workflows are not pushed.

The result is a normal bot.ts project: review the generated code, fill your `.env` (your bot token is never requested by the generator), install the dependencies and host it where you want.

## Modify a bot

Open one of your bots and describe the change. New elements are scaffolded and existing files are edited, giving a new revision that you can download or push again.

## Modify from the local dashboard

The **AI Modify** page of the [dashboard](dashboard.md) does the same for a bot running on your machine:

1. Click **Connect to bot.ts cloud**, sign in and pick the bot. The connection uses OAuth with PKCE; the tokens are stored in `.botts/saas.json`, readable only by you, and are limited to one bot.
2. Write your request. Your `src` directory and `package.json` (text files only, 2 MB maximum, no `.env` file) are sent to bot.ts cloud.
3. If the modification is not covered by your plan, pay in the Stripe Checkout page. The generation starts automatically.
4. Review the diff, then click **Apply changes**. Nothing is written before that. Files outside the project, `.env` files, `.git`, `node_modules` and `.botts` can never be written.
5. In development mode the hot reload picks the changes up, otherwise restart the bot.

To remove this page, set `dashboard: { enabled: true, saas: { enabled: false } }` in your config.

## Pricing

| | Without subscription | Pro: 5 € per month |
| --- | --- | --- |
| Create a bot | 1 € per bot | 10 per month included, then 1 € |
| Modify a bot | 1 € per modification | 10 per month **per bot** included, then 1 € |

Payments go through Stripe Checkout, per action, only when the action is not covered. The subscription is managed in the Stripe customer portal, from the billing page. Included quotas are counted per billing period, and a generation which fails gives its slot back.
