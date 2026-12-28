import { emailProvider, mediator, publisher } from "@/lib/legal/company"
import type { LegalDocument, LegalId } from "@/lib/legal/types"
import { links, siteUrl } from "@/lib/site"

const contact = [
  publisher.email && `- Email: [${publisher.email}](mailto:${publisher.email})`,
  publisher.phone && `- Phone: ${publisher.phone}`,
  publisher.address &&
    `- Mail: ${publisher.name}, ${publisher.address}, France`,
  `- Discord help server: [join the server](${links.discord})`,
]
  .filter(Boolean)
  .join("\n")

const identity = [
  `- ${publisher.name}, sole trader registered in France (entrepreneur individuel, micro-entreprise)`,
  `- Name used on the site: ${publisher.tradeName}`,
  publisher.address && `- Address: ${publisher.address}, France`,
  `- SIREN: ${publisher.siren}`,
  `- SIRET: ${publisher.siret}`,
  "- VAT not applicable, article 293 B of the French tax code",
]
  .filter(Boolean)
  .join("\n")

const mediation = mediator
  ? `If a written complaint does not solve the problem, consumers can contact our consumer mediator for free, within one year of the complaint:

- ${mediator.name}
- ${mediator.address}
- [${mediator.url}](${mediator.url})

`
  : ""

const withdrawalContact = [publisher.name, publisher.address, publisher.email]
  .filter(Boolean)
  .join(", ")

const translation = (path: string) =>
  `*This is a translation. The [French version](${siteUrl}/fr/${path}) is the reference.*`

export const en: Record<LegalId, LegalDocument> = {
  notice: {
    slug: "notice",
    label: "Legal notice",
    title: "Legal notice",
    description: "Who publishes and who hosts the bot.ts website.",
    body: `
${translation("mentions-legales")}

## Publisher

${identity}

Publication director: ${publisher.name}.

## Contact

${contact}

## Host

Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, United States.

- Site: [vercel.com](https://vercel.com)
- Contact: [vercel.com/help](https://vercel.com/help), [privacy@vercel.com](mailto:privacy@vercel.com)

## Intellectual property

The bot.ts framework, its command line and the code of this site are published on [GitHub](${links.github}), under the licenses stated in the repository. The bot.ts name, its logo and the texts of the site belong to the publisher.

Discord is a trademark of Discord Inc. bot.ts is an independent project, neither affiliated with nor endorsed by Discord.

## Report content

To report illegal content, write to us with one of the contacts above. Give the address of the page, the content and the reason of the report.
`,
  },

  terms: {
    slug: "terms",
    label: "Terms of sale",
    title: "Terms of sale and use",
    description:
      "The rules of bot creation on bot.ts: prices, payment, withdrawal, guarantees.",
    body: `
${translation("cgv")}

These terms apply to every account opened and every order placed on [bot-ts.ghom.fr](${siteUrl}). You accept them when you create an account or place an order. The bot.ts framework, free and open source, follows its own license.

## 1. Seller

${identity}

${contact}

## 2. The service

You describe a Discord bot, and an artificial intelligence writes its source code with the bot.ts framework. You can then ask for changes. You receive the files of the project, to download or to push to a GitHub repository.

- The supply starts as soon as the payment is confirmed. A generation usually takes a few minutes.
- To use the project, you need a Discord account, and a computer or a server with Node.js, Bun or Deno.
- Hosting the bot is not included. Your host may charge you for it.
- No minimum quality of service or availability of the site is guaranteed.

The code is produced by an artificial intelligence: it can contain mistakes. Read it and test it before you put it online, especially if it moderates a server or stores data. This does not reduce your legal guarantees, described in section 8.

## 3. Account

You sign in with Discord or GitHub. You must be 18, or have the agreement of your legal representative, to place an order. You are responsible for the access to your Discord or GitHub account.

## 4. Prices

| Offer | Price |
| --- | --- |
| Creation of a bot | 1 € |
| Change to a bot | 1 € |
| Pro subscription | 5 € per month |

The Pro subscription includes, each month, 10 bot creations and 10 changes per bot. Beyond that, each action costs 1 €. What is not used is not carried over to the next month. A generation that fails is not counted, up to 10 failures per month: each further failure is counted in the included creations and changes.

Prices are in euros and are the prices to pay. VAT not applicable, article 293 B of the French tax code. The price of an order is the one displayed when you place it.

## 5. Order and payment

1. You write your request and start the creation or the change.
2. If your subscription does not include it, the price is displayed. You ask for the immediate start, then the Stripe payment page opens. You can still go back.
3. The order is placed when you confirm the payment.

Stripe processes the payment: we never see or store your card number. Your past payments are on the [Billing](${siteUrl}/app/billing) page.

A paid generation that fails can be started again up to 3 times without paying. If it still fails, contact us to be refunded. A refunded order cannot be started again.

## 6. Duration and cancellation of Pro

The subscription lasts one month and renews every month until it is cancelled. There is no minimum duration and no cancellation fee.

You can cancel online at any time: [Billing](${siteUrl}/app/billing) page, then **Manage payments**. The subscription stays active until the end of the month already paid.

We announce a price change at least one month before it applies. You can cancel before that date.

## 7. Right of withdrawal

A consumer normally has **14 days** to withdraw from an online purchase, without giving a reason. This is how this right applies here.

### Creation and change of a bot

The code is written and delivered as soon as you pay. Before you pay, you ask for the generation to start at once and you accept that you lose your right of withdrawal, by checking a box. **The order is therefore not refunded if you change your mind.** We confirm this agreement in writing.

This changes nothing if the generation fails (section 5), nor to your legal guarantees (section 8).

### Pro subscription

You can withdraw for 14 days after you subscribe. A monthly renewal is not a new order: it does not start this period again.

Before you pay, you ask for the subscription to start at once. If you withdraw, **what you already used is deducted from the refund**. Each creation or change started with the subscription before you withdraw is a separate service, fully performed once delivered. It remains due at its price without subscription, €1, kept from the refund up to the price paid. For example, after the creation of a bot, €4 is refunded; from 5 actions, nothing is left to refund. A generation that failed does not count. The subscription ends at once.

The easiest way is online: [Withdraw](${siteUrl}/app/withdraw) page, then **Withdraw from contract here**. You get a receipt at once, to save, with the content of your statement, its date and its time.

You can also send us a clear statement before the end of the 14 days, with one of the contacts of section 1. You can use the form below, but you do not have to. We confirm in writing that we received it.

We refund you at the latest 14 days after your request, with the payment method of the order and at no cost.

### Withdrawal form

> (Complete and return this form only if you wish to withdraw from the contract.)
>
> To ${withdrawalContact}:
>
> I/We (\\*) hereby give notice that I/We (\\*) withdraw from my/our (\\*) contract of sale of the following goods (\\*)/for the provision of the following service (\\*):
>
> Ordered on (\\*)/received on (\\*):
>
> Name of consumer(s):
>
> Address of consumer(s):
>
> Signature of consumer(s) (only if this form is notified on paper):
>
> Date:
>
> (\\*) Delete as appropriate.

## 8. Legal guarantees

Consumers have two years from the supply of the digital content or service to use the legal guarantee of conformity. During the first year, they only have to show that the defect exists, not when it appeared.

- We bring the content or service into conformity without undue delay, at no cost and without major inconvenience for you.
- You can keep it at a reduced price, or end the contract with a full refund, when we refuse or fail to fix it, when the fix is unduly late, has a cost or causes you a major inconvenience, or when the defect is serious enough to justify it at once. A minor defect does not allow you to end a paid contract.
- The guarantee includes the updates needed to stay in conformity. It is suspended while the content or service is unavailable for repair.

These rights come from articles L. 224-25-1 to L. 224-25-31 of the French consumer code. Consumers also have the guarantee against hidden defects of articles 1641 to 1649 of the French civil code, for two years from the discovery of the defect. The full official text is in the [French version](${siteUrl}/fr/cgv).

With the Pro subscription, access to the included creations and changes is guaranteed for the whole duration of the subscription. To use a guarantee, contact us with one of the contacts of section 1.

## 9. Rights on the code

Your descriptions remain yours. We claim no right on the files written for you: you can use, change, publish and sell them. The parts that come from the bot.ts framework and from open source libraries keep their license.

Another user with a similar request can receive similar code.

## 10. Forbidden uses

You must not use the service to:

- create a bot that breaks the law or the [rules of Discord](https://discord.com/terms), for example for spam, phishing, account theft or harassment;
- attack or overload the site, or bypass its limits and its payments;
- send personal data or secrets, such as the token of a bot, in a description.

After a serious breach, we can suspend the account and explain why. You can contest this decision by answering us. Paid orders that were not supplied are refunded.

## 11. Liability

You are responsible for your bot once it is online: its actions, the data it processes and the respect of the rules of Discord. We are not liable for outages of Discord, GitHub or your host, or for the changes you make to the code.

Nothing in these terms limits the rights that the law gives to consumers.

## 12. Personal data

The [privacy policy](${siteUrl}/legal/privacy) explains which data is used and what your rights are.

## 13. Changes to these terms

The version that applies to an order is the one online on the day of the order. For a current subscription, we announce every important change at least one month ahead. You can save or print this page to keep a copy.

## 14. Complaints and disputes

Contact us first: this solves most problems.

${mediation}These terms follow French law. If you live in another country of the European Union, you keep the protection of the mandatory rules of your country. Without an agreement, the dispute goes to the courts designated by law; a consumer can go to the court of their home.
`,
  },

  privacy: {
    slug: "privacy",
    label: "Privacy",
    title: "Privacy policy",
    description: "The data used by bot.ts, why, for how long, and your rights.",
    body: `
${translation("confidentialite")}

We do not sell your data and we show no ads. We only count the visits, without identifying you.

## Controller

${publisher.name}, sole trader registered in France, SIRET ${publisher.siret}.

${contact}

## Data we use

| Data | Why | Legal basis |
| --- | --- | --- |
| Discord or GitHub account: identifier, name, email, picture | Create your account and sign you in | Contract |
| GitHub access token, encrypted | Push a bot to your repositories, if you allowed it | Contract |
| Authorizations of your local dashboards | Link a dashboard to your account | Contract |
| Descriptions, files and history of your bots | Create, change and display your bots | Contract |
| Payments: amount, date, reference, Stripe customer identifier | Charge you, manage the subscription, keep the accounts | Contract, legal obligation |
| Agreement given before the payment: date, time, language | Prove your agreement and confirm it to you | Legal obligation |
| Withdrawal: name, email, order, date and time | Refund you and give you the proof | Legal obligation |
| Messages sent to the Bit assistant | Write the answer | Legitimate interest: answer visitors |
| Keyed hash of the IP address of the users of Bit | Limit the number of questions per day | Legitimate interest: prevent abuse |
| Number of views per page and per day, and site you come from: totals only | Know how the site is used | Legitimate interest: improve the site |
| Technical logs: IP address, page, date, error | Run and protect the site | Legitimate interest: security |

Signing in and the description are required to create a bot. The service cannot be supplied without them.

Signing in with GitHub only gives access to your profile and your email. Access to your repositories, private ones included, is asked separately, the first time you push a bot: GitHub requires it to create a private repository. We only use it to create the repository of the bot and push its files, when you ask for it. You can remove this access in the [GitHub settings](https://github.com/settings/applications).

**Do not write personal data or secrets** in a description or a message to Bit.

## Who receives this data

- **Vercel** (United States): hosting of the site, technical logs and gateway to the AI models.
- **Neon**: database.
- **AI model providers**: normally Wafer (United States), or another provider chosen by the gateway of Vercel when it is unavailable. They receive your descriptions, the files needed for the request and the messages to Bit, without your name or email. We only accept providers that commit not to keep these texts and not to train models with them.
- **Stripe**: payments. Stripe receives your name, your email and your payment details.
${emailProvider.en}- **Discord and GitHub**: sign in, and push of the code to GitHub.

Bots are generated automatically. No decision with a legal effect on you is made this way.

## Transfers outside the European Union

Some of these providers, including Vercel and Wafer, process data in the United States. Vercel takes part in the EU-U.S. Data Privacy Framework and provides the standard contractual clauses of the European Commission. Contact us to know more about these safeguards.

## How long we keep it

- **Account, bots, descriptions and GitHub token**: as long as your account exists. When you delete a bot, its files and your descriptions are erased; only the date and the type of each request remain.
- **Sign-in**: it expires after 30 days without a visit.
- **Withdrawal**: as long as your account exists. Then only the date of the refund remains.
- **Accounting records**: 10 years, as required by law.
- **Counter of Bit**: it is erased with the first questions of the next day. We do not store the conversations.
- **Totals of visits**: no limit, as they say nothing about anyone.
- **Technical logs**: the duration applied by Vercel.

You can delete your account yourself, on the [Account](${siteUrl}/app/account) page. It is erased at once. We only keep the amount, the date and the reference of your payments, without your name; Stripe keeps its own records as its obligations require.

## Cookies and local storage

The site only uses what it needs to work or to remember your choices. This is why it shows no banner.

| Name | Purpose | Duration |
| --- | --- | --- |
| \`authjs.*\` (cookies) | Sign in and security | 30 days at most |
| \`locale\` (cookie) | Chosen language | 1 year |
| Local storage | Theme, progress in the launch guide, agreement given to Bit | Until you erase it |
| Session storage | Description being written, greeting of Bit | Until the tab is closed |

The counter of visits puts nothing on your device. It adds one to the total of the page: your IP address, your browser and your account are not recorded with it.

The payment page is on the site of Stripe, which has its own cookies.

The presentation video is hosted by YouTube (Google). It is only loaded if you open it: YouTube then receives your IP address and may use the storage of your browser.

## Your rights

You can ask for access to your data, its correction, its erasure, its portability, or the restriction of its processing. You can also object to the processing based on legitimate interest, and give instructions about your data after your death.

Contact us with one of the contacts above. We answer within one month. If the answer does not suit you, you can complain to the French authority, the [CNIL](https://www.cnil.fr/en), or to the one of your country.
`,
  },
}
