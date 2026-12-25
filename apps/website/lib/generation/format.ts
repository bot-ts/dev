import { Biome, type Configuration } from "@biomejs/js-api/nodejs"
import biomeConfig from "../../../framework/biome.json"

const ROOT = "/bot"

let shared: { biome: Biome; projectKey: number } | undefined

/** Biome compiled to WebAssembly: its binary is not available in the functions */
function getBiome() {
  if (!shared) {
    const { $schema, ...config } = biomeConfig
    const biome = new Biome()
    const { projectKey } = biome.openProject(ROOT)

    biome.applyConfiguration(projectKey, config as Configuration)
    shared = { biome, projectKey }
  }

  return shared
}

/** Sort the imports, apply the lint fixes and format, like `biome check --write` */
export function formatFile(path: string, content: string) {
  if (!/\.(ts|json)$/.test(path)) return content

  try {
    const { biome, projectKey } = getBiome()
    const filePath = `${ROOT}/${path}`
    const fixed = path.endsWith(".ts")
      ? biome.lintContent(projectKey, content, {
          filePath,
          fixFileMode: "safeAndUnsafeFixes",
        }).content
      : content

    return biome.formatContent(projectKey, fixed, { filePath }).content
  } catch (error) {
    // a file which does not parse is already reported, it is kept as is
    console.error(`Unable to format ${path}`, error)
    return content
  }
}

/** Format in place the files which differ from the reference */
export function formatChanged(
  files: Map<string, string>,
  reference: Map<string, string>,
) {
  for (const [path, content] of files) {
    if (reference.get(path) !== content) {
      files.set(path, formatFile(path, content))
    }
  }
}
