import { styleText } from "node:util"
import { confirm } from "@inquirer/prompts"
import { Command } from "commander"
import {
  type AddElementOptions,
  addElementToFs,
  elementPath,
} from "../../elements.js"
import { DiskFs } from "../../fs.js"
import { cwd, isBotTsProject } from "../../util.js"

export interface CommonOptions {
  yes?: boolean
  json?: boolean
  force?: boolean
  description?: string
}

/**
 * Use the flag value if given, else the default in non-interactive mode, else ask.
 */
export async function answer<T>(
  options: CommonOptions,
  flag: T | undefined,
  fallback: T,
  ask: () => Promise<T>,
): Promise<T> {
  if (flag !== undefined) return flag
  return options.yes ? fallback : ask()
}

export function requireName(options: CommonOptions, name?: string) {
  if (!name && options.yes) {
    throw new Error("A name is required with the --yes flag")
  }

  return name
}

export function addCommandFor(type: string) {
  return new Command(type)
    .argument("[name]", "Name of the element")
    .option("-y, --yes", "Do not prompt, use flags and default values")
    .option("--json", "Print the created and modified files as JSON")
    .option("--force", "Overwrite the file if it already exists")
    .option("--description <description>", "Description of the element")
    .usage("[name] [--options]")
}

export async function generate(
  options: CommonOptions,
  element: AddElementOptions,
) {
  const project = new DiskFs(cwd())
  const target = elementPath(element)
  let overwrite = options.force

  if (!overwrite && !options.yes && project.exists(target)) {
    overwrite = await confirm({
      message: `${target} already exists, overwrite it?`,
      default: false,
    })

    if (!overwrite) return
  }

  const result = addElementToFs(project, { ...element, overwrite })

  if (options.json) {
    console.log(JSON.stringify(result))
    return
  }

  console.log()
  console.log(
    `✅ ${element.type} ${styleText("blueBright", element.name)} has been created at ${styleText(
      "cyanBright",
      target,
    )}`,
  )
}

export function handle<Args extends unknown[]>(
  handler: (...args: Args) => Promise<void>,
) {
  return async (...args: Args) => {
    if (!isBotTsProject()) return process.exit(1)

    try {
      await handler(...args)
    } catch (error) {
      console.error(
        styleText(
          "red",
          error instanceof Error ? error.message : String(error),
        ),
      )
      process.exit(1)
    }
  }
}
