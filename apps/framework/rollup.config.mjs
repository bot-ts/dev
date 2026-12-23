import fs from "node:fs"
import path from "node:path"
import url from "node:url"
import alias from "@rollup/plugin-alias"
import { nodeResolve } from "@rollup/plugin-node-resolve"
import typescript from "@rollup/plugin-typescript"

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

// Fonction pour obtenir tous les fichiers d'un répertoire récursivement
function getFiles(dir) {
  if (!fs.existsSync(dir)) return []
  let files = []
  const items = fs.readdirSync(dir, { withFileTypes: true })

  for (const item of items) {
    const fullPath = path.join(dir, item.name)
    if (item.isDirectory()) {
      files = files.concat(getFiles(fullPath))
    } else if (
      item.isFile() &&
      fullPath.endsWith(".ts") &&
      !fullPath.endsWith(".d.ts")
    ) {
      files.push(fullPath)
    }
  }
  return files
}

export default {
  input: [
    "src/index.ts",
    "src/index.test.ts",
    "src/config.ts",
    "src/types.ts",
    getFiles("src/core"),
    getFiles("src/modules"),
    getFiles("src/buttons"),
    getFiles("src/commands"),
    getFiles("src/listeners"),
    getFiles("src/namespaces"),
    getFiles("src/slash"),
    getFiles("src/tables"),
    getFiles("src/cron"),
  ].flat(),
  output: {
    dir: "dist",
    format: "esm",
    sourcemap: "inline",
    entryFileNames: "[name].js",
    preserveModules: true,
    preserveModulesRoot: "src",
  },
  plugins: [
    nodeResolve(),
    alias({
      entries: [
        {
          find: "#config",
          replacement: path.resolve(__dirname, "src/config.ts"),
        },
        {
          find: "#types",
          replacement: path.resolve(__dirname, "src/types.ts"),
        },
        {
          find: "#tables",
          replacement: path.resolve(__dirname, "src/tables"),
        },
        {
          find: "#buttons",
          replacement: path.resolve(__dirname, "src/buttons"),
        },
        {
          find: "#namespaces",
          replacement: path.resolve(__dirname, "src/namespaces"),
        },
        {
          find: "#modules",
          replacement: path.resolve(__dirname, "src/modules"),
        },
      ],
    }),
    typescript(),
  ],
  preserveEntrySignatures: "strict",
  // packages, and the core behind "#core" and "#all", are resolved at runtime
  external: (id) =>
    /^#(core\/|all$)/.test(id) ||
    (!id.startsWith(".") && !id.startsWith("#") && !path.isAbsolute(id)),
}
