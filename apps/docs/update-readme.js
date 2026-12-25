const fs = require("node:fs")
const path = require("node:path")

const profile = "https://raw.githubusercontent.com/bot-ts/.github/main/profile"

async function main() {
  const response = await fetch(`${profile}/readme.md`)

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const readme = (await response.text())
    .replace(/ *<div class="title"><\/div>\n/, "")
    .replace(/ *<div class="banner">.+?<\/div>\n/s, "")

  fs.writeFileSync(
    path.join(__dirname, "README.md"),
    `---
description: Welcome to the bot.ts official documentation.
---

# Introduction

![bot.ts banner](${profile}/banner.png)

${readme}`,
  )

  console.log("README.md updated successfully.")
}

main().catch((error) => {
  console.error("Error updating README.md:", error)
  process.exitCode = 1
})
