import { confirm } from "@inquirer/prompts"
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
  importCore?: boolean
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    const name =
      requireName(options, nameArg) ??
      (await inputName("Enter the namespace name"))

    const importCore = await answer(options, options.importCore, false, () =>
      confirm({ message: "Do you want to import core?", default: false }),
    )

    await generate(options, {
      type: "namespace",
      name,
      params: { importCore },
    })
  },
)

export const command = addCommandFor("namespace")
  .description(
    "Add a namespace\nMore info: https://ghom.gitbook.io/bot.ts/usage/create-a-namespace",
  )
  .option("--import-core", "Import the core in the namespace")
  .action(handler)
