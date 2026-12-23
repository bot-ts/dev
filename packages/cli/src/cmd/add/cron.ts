import { styleText } from "node:util"
import { input, select } from "@inquirer/prompts"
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
  schedule?: string
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const name =
      requireName(options, nameArg) ??
      (await inputName("Enter a name for the cron job"))

    const description = await answer(options, options.description, "", () =>
      input({ message: "Enter a description for the cron job" }),
    )

    const flagSchedule = options.schedule?.startsWith("{")
      ? (JSON.parse(options.schedule) as object)
      : options.schedule

    const schedule = await answer<string | object>(
      options,
      flagSchedule,
      "daily",
      () =>
        select<string | object>({
          message: "Select a schedule type",
          choices: [
            {
              value: "hourly",
              name: `Simple ${styleText("gray", "(hourly, daily, weekly...)")}`,
            },
            {
              value: { type: "hour", duration: 2 },
              name: `Advanced ${styleText(
                "gray",
                "(each X minutes, hours, days...)",
              )}`,
            },
            {
              value: { second: 0, minute: 0, hour: 12 },
              name: `Custom ${styleText("gray", "(cron expression)")}`,
            },
          ],
        }),
    )

    await generate(options, {
      type: "cron",
      name,
      description,
      params: { schedule },
    })
  },
)

export const command = addCommandFor("cron")
  .description(
    "Add a cron job\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-cron",
  )
  .option(
    "--schedule <schedule>",
    "Interval name (hourly, daily...) or JSON schedule",
  )
  .action(handler)
