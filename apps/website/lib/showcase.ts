export interface ChatLine {
  author: "member" | "bot"
  text?: string
  /** Slash command displayed above the answer of the bot */
  command?: string
  embed?: { title: string; lines: string[] }
  button?: string
}

export interface ShowcaseItem {
  id: string
  label: string
  file: string
  command: string
  code: string
  chat: ChatLine[]
}

export const showcase: ShowcaseItem[] = [
  {
    id: "slash",
    label: "Slash command",
    file: "src/slash/roll.ts",
    command: "bot add slash",
    code: `import { SlashCommand } from "#core/slash"

export default new SlashCommand({
  name: "roll",
  description: "Roll a dice",
  build: (builder) => {
    builder.addIntegerOption((option) =>
      option.setName("sides").setDescription("How many sides"),
    )
  },
  async run(interaction) {
    const sides = interaction.options.getInteger("sides") ?? 6
    const value = Math.ceil(Math.random() * sides)

    await interaction.reply(\`🎲 You rolled **\${value}**\`)
  },
})`,
    chat: [
      { author: "bot", command: "/roll", text: "🎲 You rolled **4**" },
      { author: "member", text: "best of three?" },
      { author: "bot", command: "/roll", text: "🎲 You rolled **6**" },
    ],
  },
  {
    id: "command",
    label: "Text command",
    file: "src/commands/remind.ts",
    command: "bot add command",
    code: `import { Command } from "#core/command"

export default new Command({
  name: "remind",
  description: "Remind you of something",
  channelType: "all",
  positional: [
    {
      name: "delay",
      description: "When to remind you",
      type: "duration",
      required: true,
    },
  ],
  async run(message) {
    setTimeout(() => message.reply("⏰ It is time!"), message.args.delay)
    await message.reply("Got it.")
  },
})`,
    chat: [
      { author: "member", text: "!remind 10m" },
      { author: "bot", text: "Got it." },
      { author: "bot", text: "⏰ It is time!" },
    ],
  },
  {
    id: "listener",
    label: "Listener",
    file: "src/listeners/welcome.guildMemberAdd.ts",
    command: "bot add listener",
    code: `import { Listener } from "#core/listener"

export default new Listener({
  event: "guildMemberAdd",
  description: "Welcome the new members",
  async run(member) {
    const { guild } = member

    await guild.systemChannel?.send(
      \`Welcome \${member}, you are member #\${guild.memberCount}!\`,
    )
  },
})`,
    chat: [
      { author: "bot", text: "Welcome **@Nova**, you are member #128!" },
      { author: "member", text: "hey everyone 👋" },
    ],
  },
  {
    id: "button",
    label: "Button",
    file: "src/buttons/join.ts",
    command: "bot add button",
    code: `import { MessageFlags } from "discord.js"
import { Button } from "#core/button"

export type JoinButtonParams = { event: string }

export default new Button<JoinButtonParams>({
  name: "join",
  description: "Join an event",
  builder: (builder) => builder.setLabel("Join"),
  async run(interaction, { event }) {
    await interaction.reply({
      content: \`See you at \${event}!\`,
      flags: MessageFlags.Ephemeral,
    })
  },
})`,
    chat: [
      {
        author: "bot",
        embed: { title: "Movie night", lines: ["Friday, 9 pm", "12 going"] },
        button: "Join",
      },
      { author: "bot", text: "See you at Movie night!" },
    ],
  },
  {
    id: "cron",
    label: "Cron",
    file: "src/cron/standup.ts",
    command: "bot add cron",
    code: `import { TextChannel } from "discord.js"
import client from "#core/client"
import { Cron } from "#core/cron"

export default new Cron({
  name: "standup",
  description: "Open the daily thread",
  schedule: { minute: 0, hour: 9 },
  async run() {
    for (const channel of client.channels.cache.values()) {
      if (channel instanceof TextChannel && channel.name === "standup") {
        await channel.send("Good morning! What are you up to today?")
      }
    }
  },
})`,
    chat: [
      { author: "bot", text: "Good morning! What are you up to today?" },
      { author: "member", text: "shipping the new shop" },
    ],
  },
]
