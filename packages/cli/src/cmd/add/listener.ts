import { styleText } from "node:util"
import { confirm, input, select } from "@inquirer/prompts"
import { inputName } from "#src/util"
import { EVENTS } from "../../elements.js"
import {
  addCommandFor,
  answer,
  type CommonOptions,
  generate,
  handle,
} from "./shared.js"

interface Options extends CommonOptions {
  event?: string
  category?: string
  once?: boolean
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const [first, second] = nameArg?.split(".") ?? []
    const namedEvent =
      second ?? (first && Object.hasOwn(EVENTS, first) ? first : undefined)

    const event = await answer(options, options.event ?? namedEvent, "", () =>
      select({
        message: "Enter the event name",
        choices: Object.keys(EVENTS).map((event) => ({
          name: event,
          value: event,
        })),
      }),
    )

    const category = await answer(
      options,
      options.category ?? (first === event ? "" : first),
      "",
      () =>
        inputName(
          `Enter a category name ${styleText("gray", "(tracker, mod, etc)")}`,
        ),
    )

    const once = await answer(options, options.once, false, () =>
      confirm({
        message: `Is this a one-time listener? ${styleText(
          "gray",
          "(like on ready)",
        )}`,
        default: false,
      }),
    )

    const description = await answer(options, options.description, "", () =>
      input({ message: "Enter the listener description", required: false }),
    )

    await generate(options, {
      type: "listener",
      name: [category, event].filter(Boolean).join("."),
      description,
      params: { event, category, once },
    })
  },
)

export const command = addCommandFor("listener")
  .description(
    "Add a listener\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-listener",
  )
  .option("--event <event>", "Listened client event")
  .option("--category <category>", "Listener category")
  .option("--once", "Listen the event only once")
  .action(handler)
