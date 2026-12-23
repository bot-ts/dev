import type * as project from "#config"
import { importUserFile } from "./user.js"

const loaded = await importUserFile<{ config?: typeof project.config }>(
  "config",
)

if (!loaded?.config)
  throw new Error(
    `Missing "config" export in the config file of ${process.cwd()}`,
  )

export const config = loaded.config

export default config.options
