import type { ChatLine, Question } from "@/lib/marketing/types"

export interface UseCase {
  slug: string
  label: string
  title: string
  description: string
  heading: string
  lead: string
  /** Fills the composer, ready to be edited */
  prompt: string
  channel: string
  lines: ChatLine[]
  /** What is worth telling in the description */
  details: { title: string; text: string }[]
  /** Changes to ask for later */
  next: string[]
  faq: Question[]
}

export const useCases: UseCase[] = [
  {
    slug: "ticket-bot",
    label: "Ticket bot",
    title: "Custom Discord ticket bot for 1 €",
    description:
      "Describe the ticket bot your staff needs and get the complete project for 1 €. Private channels, close button and transcripts, without a monthly premium plan.",
    heading: "A ticket bot that follows your rules",
    lead: "One button, a private channel, the right staff inside. You decide the questions, the categories and what happens when it closes.",
    prompt:
      "A ticket bot. /ticket-panel posts a message with a button. The button opens a private channel between the member and the Staff role. A Close button saves the messages to a file, sends it to #ticket-logs and deletes the channel.",
    channel: "support",
    lines: [
      { author: "member", text: "I paid for a role and it is not there" },
      {
        author: "bot",
        embed: {
          title: "Contact the staff",
          lines: ["Payments, reports, questions: open a ticket."],
        },
        button: {
          label: "Open a ticket",
          reply: "Your ticket is open in **#ticket-042**.",
        },
      },
    ],
    details: [
      {
        title: "Who answers",
        text: "Name the role that sees the tickets. Several categories can go to several roles.",
      },
      {
        title: "What members fill in",
        text: "A button is enough, or a small form with the questions you always ask.",
      },
      {
        title: "How it ends",
        text: "Close and delete, archive the channel, keep a copy of the messages: say which one.",
      },
    ],
    next: [
      "Close the tickets without any message for 48 hours",
      "Allow only one open ticket per member",
      "Ask for a rating from 1 to 5 when the ticket closes",
    ],
    faq: [
      {
        question: "Can only the staff see the tickets?",
        answer:
          "Yes, when you ask for private channels: the bot then gives access to the member and to the role you name. It needs the permission to manage channels on your server.",
      },
      {
        question: "Can I change the messages of the bot later?",
        answer:
          "Yes. The code is yours: edit the texts yourself for free, or describe the change and pay 1 €.",
      },
    ],
  },
  {
    slug: "leveling-bot",
    label: "Leveling bot",
    title: "Custom Discord leveling bot for 1 €",
    description:
      "Get a Discord leveling bot with your own XP rules, role rewards and leaderboard. 1 € for the complete project, no monthly plan to unlock a feature.",
    heading: "Levels with your rules, not a premium plan's",
    lead: "Choose how members earn experience, what each level gives, and what the bot says when somebody levels up.",
    prompt:
      "Members earn 5 to 15 XP per message, at most once per minute. When they level up, the bot congratulates them in #general. Level 5 gives the Regular role and level 20 the Veteran role. /rank shows my level and /top the 10 best members.",
    channel: "general",
    lines: [
      { author: "member", command: "/rank" },
      {
        author: "bot",
        embed: {
          title: "Level 12",
          lines: ["1,840 of 2,100 XP", "4th on the server"],
        },
        button: {
          label: "See the top 10",
          reply: "**Mika** is first with level 31. Keep talking!",
        },
      },
    ],
    details: [
      {
        title: "How to earn experience",
        text: "Messages, time in voice channels, reactions. Add a delay between two gains to stop spam.",
      },
      {
        title: "What a level gives",
        text: "Write the pairs you want: level 5 for this role, level 20 for that one.",
      },
      {
        title: "Where it does not count",
        text: "List the channels to ignore, such as the ones for bot commands.",
      },
    ],
    next: [
      "Double the XP during the weekend",
      "Add a command for admins to give or remove XP",
      "Reset the leaderboard on the first day of each month",
    ],
    faq: [
      {
        question: "Where are the levels stored?",
        answer:
          "In the database of your bot, which you keep. The project can use SQLite, a simple file, or PostgreSQL and MySQL.",
      },
      {
        question: "Can I import the levels of another bot?",
        answer:
          "There is no automatic import. If you have the levels in a file, describe its format and ask for a command that reads it.",
      },
    ],
  },
  {
    slug: "economy-bot",
    label: "Economy bot",
    title: "Custom Discord economy bot for 1 €",
    description:
      "Create a Discord economy bot with your own currency, daily reward and role shop. Describe it, pay 1 € and keep the code.",
    heading: "Your own currency, your own shop",
    lead: "Name the coins, choose how to earn them and what they buy. No other server has the same economy.",
    prompt:
      "An economy with a currency called Stars. /daily gives 100 Stars once a day, /balance shows my Stars and /give sends some to a member. /shop shows the roles for sale with a Buy button. Admins add an item with /shop-add.",
    channel: "casino",
    lines: [
      { author: "member", command: "/shop" },
      {
        author: "bot",
        embed: {
          title: "Shop",
          lines: ["VIP role: 500 Stars", "You have 620 Stars"],
        },
        button: {
          label: "Buy the VIP role",
          reply: "Done! You are now **VIP** and have 120 Stars left.",
        },
      },
    ],
    details: [
      {
        title: "How coins come in",
        text: "A daily reward, messages, games, events: give the amounts, or let the bot start with simple ones.",
      },
      {
        title: "What coins buy",
        text: "Roles are the easiest. You can also sell a color, a title or access to a channel.",
      },
      {
        title: "Who is in charge",
        text: "Say which role can add items, give coins or remove them.",
      },
    ],
    next: [
      "Add a coin flip where members bet their Stars",
      "Add a weekly tax for the 10 richest members",
      "Show a leaderboard of the fortunes",
    ],
    faq: [
      {
        question: "Can members buy coins with real money?",
        answer:
          "The bot handles a virtual currency only. Real payments come with legal duties and Discord rules, so they are not something to ask for in a sentence.",
      },
      {
        question: "Can the same economy work on several servers?",
        answer:
          "Yes. Say in your description whether each server has its own balances, or whether they are shared.",
      },
    ],
  },
  {
    slug: "poll-bot",
    label: "Poll bot",
    title: "Custom Discord poll bot for 1 €",
    description:
      "Get a Discord poll bot with anonymous votes, a closing time and weighted roles. Describe your poll, pay 1 € and keep the bot.",
    heading: "Polls that vote the way you do",
    lead: "Anonymous votes, a closing time, a vote that counts double for some roles: describe the rules of your community.",
    prompt:
      "/poll creates a poll with a question, 2 to 5 choices and a duration. Members vote with buttons, one vote each, and can change it. The votes stay secret until the end, then the bot posts the results in percent.",
    channel: "votes",
    lines: [
      { author: "member", command: "/poll" },
      {
        author: "bot",
        embed: {
          title: "Movie night: which day?",
          lines: ["Friday or Saturday", "Ends in 24 hours, votes are secret"],
        },
        button: {
          label: "Vote for Friday",
          reply: "Your vote is in. You can change it until tomorrow.",
        },
      },
    ],
    details: [
      {
        title: "Who votes",
        text: "Everyone, or only some roles. A role can also count for more than one vote.",
      },
      {
        title: "What people see",
        text: "Results live, or hidden until the end. Names shown, or secret votes.",
      },
      {
        title: "When it stops",
        text: "After a duration, at a date, or when an admin presses a button.",
      },
    ],
    next: [
      "Post a poll every Monday at 6 pm",
      "Remind the members who did not vote one hour before the end",
      "Allow several choices in one poll",
    ],
    faq: [
      {
        question: "Discord already has polls. Why a bot?",
        answer:
          "For simple questions, the polls of Discord are enough. A bot is useful for the rest: secret votes, weighted roles, scheduled polls or an action when the poll ends.",
      },
      {
        question: "Are the votes really secret?",
        answer:
          "Members do not see them. The bot stores who voted to accept one vote each, so the person who runs the bot can read its database.",
      },
    ],
  },
  {
    slug: "application-bot",
    label: "Application bot",
    title: "Custom Discord application bot for 1 €",
    description:
      "Recruit staff or guild members on Discord with a form, a review channel and accept or refuse buttons. Your own application bot for 1 €.",
    heading: "Recruit without leaving Discord",
    lead: "A form for the candidate, a review channel for the staff, one button to accept. For a guild, a staff team or a roleplay server.",
    prompt:
      "/apply opens a form with 4 questions: age, time zone, experience and motivation. The answers arrive in #applications with Accept and Refuse buttons for the Officer role. Accept gives the Member role and sends a private message to the candidate.",
    channel: "applications",
    lines: [
      { author: "member", command: "/apply" },
      {
        author: "bot",
        embed: {
          title: "Application from Nova",
          lines: ["UTC+1, healer for 3 years", "Free on Tuesday and Thursday"],
        },
        button: {
          label: "Accept",
          reply: "**Nova** is now a member. Welcome to the guild!",
        },
      },
    ],
    details: [
      {
        title: "The questions",
        text: "A Discord form holds five questions. Write them as the candidates will read them.",
      },
      {
        title: "Who decides",
        text: "Name the role that accepts or refuses. You can also ask for several votes.",
      },
      {
        title: "What happens next",
        text: "A role, a private message, a thread for the interview: say what follows each answer.",
      },
    ],
    next: [
      "Ask for a reason when an application is refused",
      "Wait 14 days before the same person can apply again",
      "Open an interview thread when an application is accepted",
    ],
    faq: [
      {
        question: "Can I have several forms?",
        answer:
          "Yes. Describe each one: for example a form for the staff and another for the guild, with their own questions and channels.",
      },
      {
        question: "What about the answers of the candidates?",
        answer:
          "They stay in your Discord channels and in the database of your bot. Ask only for what you need, and delete it when you no longer do.",
      },
    ],
  },
]
