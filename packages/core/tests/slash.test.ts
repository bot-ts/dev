import { expect, test } from "bun:test"
import { SlashCommandBuilder } from "discord.js"
import { sortRequiredOptions } from "../src/slash-options.js"

test("puts the required options first, in the subcommands too", () => {
  const builder = new SlashCommandBuilder()
    .setName("poll")
    .setDescription("Polls")
    .addSubcommand((sub) =>
      sub
        .setName("create")
        .setDescription("Create a poll")
        .addStringOption((o) =>
          o.setName("question").setDescription("q").setRequired(true),
        )
        .addStringOption((o) => o.setName("choice").setDescription("c"))
        .addStringOption((o) =>
          o.setName("duration").setDescription("d").setRequired(true),
        ),
    )

  sortRequiredOptions(builder)

  const [create] = builder.toJSON().options as {
    options: { name: string }[]
  }[]
  expect(create.options.map((option) => option.name)).toEqual([
    "question",
    "duration",
    "choice",
  ])
})
