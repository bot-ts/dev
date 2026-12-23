import type { Options } from "prettier"
import * as babel from "prettier/plugins/babel"
import * as estree from "prettier/plugins/estree"
import * as typescript from "prettier/plugins/typescript"
import { format } from "prettier/standalone"

// Biome is not available in the functions: same style as apps/framework/biome.json
const style: Options = {
  useTabs: false,
  tabWidth: 2,
  semi: false,
  singleQuote: false,
  trailingComma: "all",
  printWidth: 80,
  plugins: [babel, estree, typescript],
}

function parserOf(path: string) {
  if (path.endsWith(".ts")) return "typescript"
  if (path === "package.json") return "json-stringify"
  if (path.endsWith(".json")) return "json"
}

export async function formatFile(path: string, content: string) {
  const parser = parserOf(path)

  if (!parser) return content

  try {
    return await format(content, { ...style, parser })
  } catch {
    // a file which does not parse is already reported, it is kept as is
    return content
  }
}

/** Format in place the files which differ from the reference */
export async function formatChanged(
  files: Map<string, string>,
  reference: Map<string, string>,
) {
  for (const [path, content] of files) {
    if (reference.get(path) !== content) {
      files.set(path, await formatFile(path, content))
    }
  }
}
