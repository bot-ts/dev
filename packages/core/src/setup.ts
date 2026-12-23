import { importUserFile } from "./user.js"

/**
 * Load the files of the project which configure the core, call it before the handlers
 */
export async function setup() {
  await importUserFile("core/database")
}
