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
  label?: string
  param?: string[]
}

async function promptParams() {
  const params: Record<string, string> = {}

  while (
    await confirm({
      message: `Do you want to add ${Object.keys(params).length ? "more " : ""}parameters?`,
    })
  ) {
    const paramName = await input({ message: "Enter a parameter name" })

    const paramType = await select({
      message: "Select a parameter type",
      choices: [
        { name: "String", value: "string" },
        { name: "Number", value: "number" },
        { name: "Boolean", value: "boolean" },
      ],
    })

    const optional = await confirm({
      message: "Is this parameter optional?",
      default: false,
    })

    params[paramName + (optional ? "?" : "")] = paramType
  }

  return params
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const name =
      requireName(options, nameArg) ??
      (await inputName("Enter a name for the button"))

    const description = await answer(options, options.description, "", () =>
      input({ message: "Enter a description for the button" }),
    )

    const label = await answer(options, options.label, name, () =>
      input({
        message: "Enter the text to display on the button",
        required: true,
      }),
    )

    const flagParams =
      options.param &&
      Object.fromEntries(
        options.param.map((param) => {
          const [key, type = "string"] = param.split(":")
          return [key, type]
        }),
      )

    const params = await answer(options, flagParams, {}, promptParams)

    await generate(options, {
      type: "button",
      name,
      description,
      params: { label, params },
    })
  },
)

export const command = addCommandFor("button")
  .description(
    "Add a button\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-button",
  )
  .option("--label <label>", "Text displayed on the button")
  .option(
    "--param <name:type...>",
    "Button parameters (string, number or boolean, name? if optional)",
  )
  .action(handler)
