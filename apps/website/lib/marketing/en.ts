import type { Copy } from "./types"

export const en: Copy = {
  name: "English",
  openGraphLocale: "en_US",
  nav: { docs: "Docs", pricing: "Pricing", faq: "FAQ", menu: "Menu" },
  create: "Create a bot",
  prompt: {
    label: "Describe your bot",
    placeholder: "When someone joins, welcome them and let them pick a role…",
    submit: "Create my bot for 1 €",
    note: "No subscription. You see the price before you pay.",
    ideas: [
      {
        label: "Tickets",
        prompt:
          "A ticket bot: a button opens a private channel between the member and the staff, and another button closes it.",
      },
      {
        label: "Levels",
        prompt:
          "Members earn experience when they talk, level up, and see a leaderboard with /top.",
      },
      {
        label: "Coins and shop",
        prompt:
          "Members earn coins when they talk. Add /balance, and a shop where they buy roles with buttons.",
      },
    ],
  },
  demo: {
    channel: "help",
    lines: [
      { author: "member", text: "How do I reach the staff?" },
      {
        author: "bot",
        embed: {
          title: "Need a hand?",
          lines: ["Open a ticket. Only you and the staff will see it."],
        },
        button: {
          label: "Open a ticket",
          reply: "Your ticket is open in **#ticket-042**. We are on our way!",
        },
      },
    ],
  },
  slider: {
    title: "Do the maths for your bot",
    text: "A bot is made once, then changed now and then. Move the sliders to match your plans.",
    months: "Months you keep an AI subscription",
    changes: "Changes you ask for after the first version",
    subscription: "AI subscription at 20 € a month",
    ours: "bot.ts, 1 € per bot and per change",
    note: "20 € a month is the usual order of magnitude of a personal AI plan. Hosting is separate in both cases.",
  },
  comparison: {
    title: "A general AI, or a tool that only makes Discord bots",
    subscription: "General AI at 20 € a month",
    rows: [
      {
        topic: "You pay",
        subscription: "Every month, even when your bot does not change",
        ours: "1 € when you create a bot, 1 € when you change it",
      },
      {
        topic: "You start with",
        subscription: "A blank conversation, and the right questions to find",
        ours: "A sentence, and a framework built for Discord bots",
      },
      {
        topic: "When the code has errors",
        subscription: "You run it, then paste the errors back",
        ours: "It is compiled and repaired before you receive it",
      },
      {
        topic: "To put it online",
        subscription: "You ask, then sort through the answers",
        ours: "A step-by-step guide prepared for your bot",
      },
      {
        topic: "In the end you have",
        subscription: "Files to assemble and organise yourself",
        ours: "A complete project, as a zip or on your GitHub",
      },
    ],
    developers:
      "You already pay for an AI and you like to code? Keep it, and use our free framework with it.",
    developersLink: "Read the docs",
  },
  film: {
    watch: "Watch the film (in French) · 44 s",
    title: "bot.ts in 44 seconds",
  },
  steps: {
    title: "From a sentence to a bot online",
    items: [
      {
        title: "Describe it",
        text: "Say what the bot should do, in your own words and in your language.",
      },
      {
        title: "Receive it",
        text: "The project is written, compiled and handed to you. Every file is yours.",
      },
      {
        title: "Launch it",
        text: "Follow the guide, on your computer or on the host you choose. Your bot token stays with you.",
      },
    ],
  },
  madeWith: {
    title: "Already made with bot.ts",
    text: "Communities and developers built these bots on our framework, the same one behind every bot we create. Their code is public: have a look.",
    bots: {
      labTools:
        "Runs the Les Laboratoires server: moderation, points, topics and reminders.",
      unicornTrap: "Manages the colours of a server’s roles.",
      djsDocs: "Searches the discord.js documentation from Discord.",
      eddy: "A chatbot which answers your messages, just for fun.",
      glink: "Links private channels between several servers.",
      ruelStroud:
        "Keeps track of a budget: accounts, transactions and subscriptions.",
      uxi: "The bot of the winthemers community: artists, setups and showcase channels.",
      strad: "Moderation, ranks and a shop for the Stradivarius server.",
      channelLimiter: "Limits how much each member can post in a channel.",
      lgBot: "A role-playing party game, in development.",
      aleks: "The bot of the Talent Hub community.",
      enebot: "A small utility bot.",
    },
  },
  pricing: {
    title: "Pay for the bot, not for the month",
    text: "And if you write the code yourself, everything is free.",
    plans: [
      {
        name: "Framework",
        price: "Free",
        unit: "open source",
        text: "The framework and the CLI, on your machine.",
        perks: [
          "Unlimited bots",
          "CLI generators",
          "Local dashboard",
          "Community support on Discord",
        ],
        cta: "Read the docs",
      },
      {
        name: "Pay as you go",
        price: "1 €",
        unit: "per bot",
        text: "Create bots from a description, without subscription.",
        perks: [
          "1 € per bot created",
          "1 € per modification",
          "Download as zip",
          "Push to GitHub",
        ],
        cta: "Create a bot",
      },
      {
        name: "Pro",
        price: "5 €",
        unit: "per month",
        text: "For those who build and iterate often.",
        perks: [
          "10 bot creations included each month",
          "10 modifications per bot included each month",
          "Then 1 € per bot or modification",
          "Cancel anytime",
        ],
        cta: "Go Pro",
      },
    ],
  },
  faqTitle: "Questions",
  closing: "What will your bot do?",
  more: "Keep reading",
  footer: {
    tagline:
      "Custom Discord bots from a sentence, on an open source framework made by Ghom.",
    languages: "Languages",
  },
  pages: {
    home: {
      slug: "",
      label: "Home",
      title: "Create a custom Discord bot for 1 €, without subscription",
      description:
        "Describe your Discord bot and get the complete project for 1 €. No 20 € a month AI subscription, no coding, and the code is yours.",
      heading: "Your own Discord bot for 1 €. Not 20 € a month.",
      lead: "Describe it in a sentence. You get a complete bot, checked, with a guide to put it online. And the code is yours.",
      points: [],
      faq: [
        {
          question: "Why not just ask ChatGPT, Claude or Gemini?",
          answer:
            "You can, and it works well if you are at ease with code: you organise the files, run them and send the errors back. bot.ts does that part for you, on a framework made for Discord, and you pay 1 € per bot instead of a monthly plan.",
        },
        {
          question: "Do I need to know how to code?",
          answer:
            "No. You describe the bot, then a guide shows you each step to start it: creating the bot on Discord, inviting it to your server, and keeping it online.",
        },
        {
          question: "What do I receive exactly?",
          answer:
            "The source code of a complete bot.ts project, to download as a zip or push to a GitHub repository. It is a normal TypeScript project: you, or any developer, can edit it.",
        },
        {
          question: "Is hosting included?",
          answer:
            "No. The bot runs on your computer or on the host of your choice, and the guide covers both. Some hosts charge for it.",
        },
        {
          question: "Do you need my Discord bot token?",
          answer:
            "No. The token stays with you, in the .env file of your project. We never ask for it.",
        },
        {
          question: "Is the framework free?",
          answer:
            "Yes. The framework, the CLI and the local dashboard are free and open source. Only the creation and modification of bots from a description is paid.",
        },
      ],
    },
    ai: {
      slug: "discord-bot-with-ai",
      label: "bot.ts or an AI subscription?",
      title: "Make a Discord bot with AI: ChatGPT or bot.ts?",
      description:
        "ChatGPT, Claude or Gemini can write a Discord bot. See what is left for you to do, what it costs, and when bot.ts at 1 € is the better choice.",
      heading: "You need one bot. Why pay for an AI all year?",
      lead: "A general AI answers everything, every month, for about 20 €. bot.ts makes one thing, your Discord bot, for 1 €.",
      points: [
        {
          title: "It knows the ground",
          text: "The AI fills in a framework made for Discord bots. Commands, buttons, scheduled tasks and database already have their place.",
        },
        {
          title: "It checks its work",
          text: "The project is compiled before you receive it. When an error shows up, it goes back to the AI, not to you.",
        },
        {
          title: "It stays with you to the end",
          text: "The code is only half of the way. The guide takes you from the zip file to a bot that answers in your server.",
        },
      ],
      faq: [
        {
          question: "Is ChatGPT bad at making Discord bots?",
          answer:
            "No. General AIs write good code. The difference is the work around it: choosing a structure, assembling the files, running them, fixing the errors and putting the bot online.",
        },
        {
          question: "When is an AI subscription the better choice?",
          answer:
            "When you code, or when you use the AI for many other things. In that case, keep it and use our framework for free: each project comes with instructions for coding assistants.",
        },
        {
          question: "Can I change my bot later?",
          answer:
            "Yes. Describe the change for 1 €, edit the files yourself, or give the project to any developer or AI.",
        },
      ],
    },
    noCode: {
      slug: "discord-bot-without-coding",
      label: "Make a bot without coding",
      title: "Make a Discord bot without coding",
      description:
        "Create a custom Discord bot without writing code: describe it, get the project for 1 €, and follow a step-by-step guide to put it online.",
      heading: "You know what your bot should do. That is enough.",
      lead: "Write it the way you would explain it to a friend. We take care of the code, and the guide takes care of the rest.",
      points: [
        {
          title: "Your words, not a block editor",
          text: "No diagram to wire, no menu to learn. If you can describe it, you can ask for it.",
        },
        {
          title: "Every step explained",
          text: "Where to click on Discord, which file to open, what to do when something is stuck. One step at a time.",
        },
        {
          title: "Room to grow",
          text: "A new idea next month? Describe the change. The bot keeps what it already does.",
        },
      ],
      faq: [
        {
          question: "What if I do not understand a step?",
          answer:
            "Ask Bit, the small robot at the bottom of the page, or come to our Discord server, where people answer.",
        },
        {
          question: "Do I have to install something?",
          answer:
            "To run the bot on your computer, yes: one free program, and the guide gives the link. With an online host, you mostly work in your browser.",
        },
        {
          question: "What should I write in the description?",
          answer:
            "Who uses the bot, what they type or click, and what should happen. Two or three sentences are often enough.",
        },
      ],
    },
    own: {
      slug: "own-your-discord-bot",
      label: "Own your bot",
      title: "Custom Discord bot: own it instead of renting it",
      description:
        "Stop paying each month for premium features of a shared bot. Get a custom Discord bot with your name and your rules for 1 €, code included.",
      heading: "Stop renting your bot. Own it.",
      lead: "Your name, your picture, your rules. For 1 €, you get a bot that belongs to you, with all its code.",
      points: [
        {
          title: "Made for your server",
          text: "Only the commands you asked for, with your words. Not a hundred features to switch off.",
        },
        {
          title: "No feature behind a lock",
          text: "What you asked for is in the code. There is no premium plan to unlock it.",
        },
        {
          title: "It does not depend on us",
          text: "The project runs without our website. If we disappear tomorrow, your bot stays online.",
        },
      ],
      faq: [
        {
          question: "Can I choose the name and the picture of the bot?",
          answer:
            "Yes. You create the bot on Discord with your own account, so you choose its name, its picture and its description.",
        },
        {
          question: "Can I sell or share my bot?",
          answer:
            "The files written for you are yours. The framework underneath is open source, under the ISC licence.",
        },
        {
          question: "Can one bot serve several servers?",
          answer:
            "Yes. Invite it to as many servers as you want, within the rules of Discord for large bots.",
        },
      ],
    },
  },
}
