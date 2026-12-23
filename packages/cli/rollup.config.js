const json = require("@rollup/plugin-json")
const typescript = require("@rollup/plugin-typescript")

const bundle = (input, file, banner) => ({
  input,
  output: { file, format: "cjs", banner },
  external: (id) => !id.startsWith(".") && !id.startsWith("#") && !id.startsWith("/"),
  plugins: [
    json(),
    typescript({ incremental: false, tsBuildInfoFile: undefined }),
  ],
})

module.exports = [
  bundle("src/index.ts", "bin/index.js", "#!/usr/bin/env node"),
  bundle("src/api.ts", "bin/api.js"),
]
