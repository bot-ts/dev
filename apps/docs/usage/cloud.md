---
description: Create and modify bots from a prompt on bot-ts.ghom.fr.
---

# bot.ts cloud

[bot-ts.ghom.fr/app](https://bot-ts.ghom.fr/app) generates a complete bot.ts project from a description, and applies changes you describe. The framework, the CLI and the local dashboard stay free and open source: only the generations are paid.

## Create a bot from a prompt

1. Open [bot-ts.ghom.fr/app](https://bot-ts.ghom.fr/app) and sign in with **Continue with Discord** or **Continue with GitHub**.
2. Under **New bot**, describe your bot. You can also choose the runtime, the package manager, the database and the prefix (the last two are automatic by default).
3. Click **Create the bot**. If it is not included in your plan, you first pay in Stripe Checkout.
4. The progress page shows each step: the service plans the elements (commands, slash commands, listeners, buttons, cron jobs, tables, namespaces), scaffolds them with the [CLI](../command-line/programmatic-api.md), writes their code and validates it.
5. Click **Launch your bot** to follow the [step by step guide](#launch-your-bot), or **See the files** to browse the project. The page of the bot lets you get it at any time:
   * **Download zip**;
   * or **Push to GitHub**: choose a repository name and whether it is private. The first time, click **Link GitHub**: the service asks for access to your repositories, even if you signed in with GitHub. `.env` files and GitHub workflows are not pushed. When the repository already exists, the button becomes **Commit on top of it** to confirm.

The result is a normal bot.ts project: review the generated code, fill your `.env` (your bot token is never requested by the generator), install the dependencies and host it where you want.

## Modify a bot

Open one of your bots from the **Bots** page, describe the change under **Modify with a prompt** and click **Apply**. New elements are scaffolded and existing files are edited, giving a new entry in the **History** that you can download or push again.

## Launch your bot

The **Launch your bot** page guides you from the zip to a bot online on your server, without writing code: create the application on Discord, start the bot on your computer, invite it, try it, then host it on Railway, Render, a VPS or any host able to run a `Dockerfile`.

The zip contains launchers for this:

* `start.bat` on Windows, `start.sh` on macOS and Linux. They ask for the token of your bot, check it, fill the `.env` file, enable the intents the bot needs, show the invitation link, install the dependencies and start the bot.
* `node launch/start.mjs --setup` does the configuration only, for a server.

Your token stays in the `.env` file on your machine: bot.ts cloud never asks for it.

## Modify from the local dashboard

The **AI Modify** page of the [dashboard](dashboard.md) does the same for a bot running on your machine:

1. Click **Connect to bot.ts cloud**, sign in, pick the bot (or **A new bot, imported from the dashboard**) and click **Allow**. The connection uses OAuth with PKCE; the tokens are stored in `.botts/saas.json`, readable only by you, and are limited to one bot.
2. Write your request and click **Generate changes**. Your `src` directory and `package.json` (text files only, 2 MB maximum, no `.env` file) are sent to bot.ts cloud.
3. If the modification is not covered by your plan, click **Open checkout** and pay in the Stripe Checkout page. The generation starts automatically.
4. Review the diff, then click **Apply changes**. Nothing is written before that. Files outside the project, `.env` files, `.git`, `node_modules` and `.botts` can never be written.
5. In development mode the hot reload picks the changes up, otherwise restart the bot.

{% hint style="info" %}
Linking only works from a dashboard opened on `127.0.0.1` or `localhost`, on the machine running the bot. With a [remote dashboard](dashboard.md), link it once from that machine (for example through an SSH tunnel).
{% endhint %}

You can revoke a linked dashboard at any time from the **Account** page, under **Connected dashboards**.

To remove the **AI Modify** page, set `dashboard: { enabled: true, saas: { enabled: false } }` in your config.

## Refunds

The code is generated and delivered as soon as you pay. Before the payment you ask for this immediate start, so a bot or a modification is **not refunded if you change your mind**. A paid generation that fails can be started again for free, up to 3 times. With Pro, a failure does not use the quota, up to 10 failures per month.

You can withdraw from Pro for 14 days after you subscribe: on the **Billing** page, click **Withdraw from contract here**, then **Confirm withdrawal**. The subscription ends at once, and each creation or modification used is deducted from the refund at its normal price, €1, except the failed ones.

## Delete your account

On the **Account** page, click **Delete my account**. Your profile, your bots and your requests are deleted at once, and a Pro subscription stops. Download your bots first: this cannot be undone. The repositories already pushed to GitHub are kept.

## Pricing

| | Without subscription | Pro: 5 € per month |
| --- | --- | --- |
| Create a bot | 1 € per bot | 10 per month included, then 1 € |
| Modify a bot | 1 € per modification | 10 per month **per bot** included, then 1 € |

Payments go through Stripe Checkout, per action, only when the action is not covered. Subscribe with **Subscribe to Pro** on the **Billing** page; **Manage payments** opens the Stripe customer portal to manage or cancel the subscription. Included quotas are counted per billing period, and a generation which fails gives its slot back.
