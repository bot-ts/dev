import { confirm, input } from "@inquirer/prompts"
import { inputName } from "#src/util"
import {
  addCommandFor,
  answer,
  type CommonOptions,
  generate,
  handle,
  requireName,
} from "./shared.js"

interface Options extends CommonOptions {
  guildOnly?: boolean
  ownerOnly?: boolean
  subcommands?: boolean
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const name =
      requireName(options, nameArg) ??
      (await inputName("Enter the command name"))

    const description = await answer(options, options.description, name, () =>
      input({ message: "Enter the command description" }),
    )

    const guildOnly = await answer(options, options.guildOnly, false, () =>
      confirm({ message: "Is this command for guilds only?", default: false }),
    )

    const botOwnerOnly = await answer(options, options.ownerOnly, false, () =>
      confirm({
        message: "Is this command for bot owner only?",
        default: false,
      }),
    )

    const withSubs = await answer(options, options.subcommands, false, () =>
      confirm({
        message: "Does this command have subcommands or options?",
        default: false,
      }),
    )

    await generate(options, {
      type: "slash",
      name,
      description,
      params: { guildOnly, botOwnerOnly, withSubs },
    })
  },
)

export const command = addCommandFor("slash")
  .description(
    "Add a slash command\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-command#slash-commands",
  )
  .option("--guild-only", "Command for guilds only")
  .option("--owner-only", "Command for the bot owner only")
  .option("--subcommands", "Command with subcommands or options")
  .action(handler)
