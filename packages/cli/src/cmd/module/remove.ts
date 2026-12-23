import { styleText } from "node:util"
import { confirm, select } from "@inquirer/prompts"
import { Command } from "commander"
import {
  getInstalledModuleNames,
  isBotTsProject,
  type OutputOptions,
  readModuleInfo,
  removeModule,
  runCommand,
} from "#src/util"

function remove(name: string) {
  if (!getInstalledModuleNames().includes(name)) {
    throw new Error(`Module "${name}" is not installed`)
  }

  const { version } = readModuleInfo(name)

  removeModule(name)

  return { removed: true, name, version }
}

export const handler = async (name?: string, options: OutputOptions = {}) => {
  if (!isBotTsProject()) return process.exit(1)

  await runCommand(options, async () => {
    if (name) return remove(name)

    if (options.yes || options.json) throw new Error("Missing module name")

    const modules = getInstalledModuleNames()

    if (modules.length === 0) {
      console.log(styleText("gray", "No modules installed"))
      return
    }

    const selected = await select({
      message: "Select a module to remove",
      choices: modules.map((n) => ({ name: n, value: n })),
    })

    const confirmed = await confirm({
      message: `Are you sure you want to permanently delete the "${selected}" module?`,
      default: false,
    })

    if (!confirmed) {
      console.log(styleText("gray", "Aborted"))
      return
    }

    return remove(selected)
  })
}

export const command = new Command("remove")
  .description("Remove a module permanently")
  .usage("[name] [--options]")
  .argument("[name]", "name of the installed module")
  .option("-y, --yes", "never prompt")
  .option("--json", "print the result as JSON")
  .action(handler)
