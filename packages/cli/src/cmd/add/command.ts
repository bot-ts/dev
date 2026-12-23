import { confirm, input, select } from "@inquirer/prompts"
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
  channelType?: string
  ownerOnly?: boolean
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const name =
      requireName(options, nameArg) ??
      (await inputName("Enter the command name"))

    const description = await answer(options, options.description, "", () =>
      input({ message: "Enter the command description" }),
    )

    const channelType = await answer(options, options.channelType, "all", () =>
      select({
        message: "Select the channel type",
        choices: [
          { name: "All Channels", value: "all" },
          { name: "Direct Messages", value: "dm" },
          { name: "Guild Channels", value: "guild" },
        ],
        default: "all",
      }),
    )

    const botOwnerOnly = await answer(options, options.ownerOnly, false, () =>
      confirm({
        message: "Is this command for bot owner only?",
        default: false,
      }),
    )

    await generate(options, {
      type: "command",
      name,
      description,
      params: { channelType, botOwnerOnly },
    })
  },
)

export const command = addCommandFor("command")
  .description(
    "Add a command\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-command",
  )
  .option("--channel-type <type>", "all, dm or guild")
  .option("--owner-only", "Command for the bot owner only")
  .action(handler)
