import { styleText } from "node:util"
import { Command } from "commander"
import {
  getInstalledModuleNames,
  isBotTsProject,
  type OutputOptions,
  readModuleInfo,
  readModulesConfig,
  runCommand,
} from "#src/util"

export const handler = async (options: OutputOptions = {}) => {
  if (!isBotTsProject()) return process.exit(1)

  await runCommand(options, async () => {
    const config = readModulesConfig()
    const modules = getInstalledModuleNames().map((name) => ({
      ...readModuleInfo(name),
      enabled: config.modules[name] !== false,
    }))

    if (options.json) return modules

    if (modules.length === 0) {
      console.log(styleText("gray", "No modules installed"))
    }

    for (const module of modules) {
      console.log(
        `${styleText("magentaBright", module.name)} ${styleText(
          "gray",
          module.version ?? "",
        )} ${module.enabled ? "enabled" : "disabled"}`,
      )
    }
  })
}

export const command = new Command("list")
  .description("List the installed modules")
  .usage("[--options]")
  .option("-y, --yes", "never prompt")
  .option("--json", "print the result as JSON")
  .action(handler)
