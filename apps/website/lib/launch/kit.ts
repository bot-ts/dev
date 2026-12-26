import type { ProjectFile } from "@/lib/files"
import { launchInfo } from "@/lib/launch/info"
import { startScript } from "@/lib/launch/start"

export type LaunchBot = {
  name: string
  runtime: string
  packageManager: string
}

export const RUNTIMES: Record<
  string,
  { label: string; url: string; run: string; image: string }
> = {
  node: {
    label: "Node.js",
    url: "https://nodejs.org/en/download",
    run: "node",
    image: "node",
  },
  bun: {
    label: "Bun",
    url: "https://bun.sh/docs/installation",
    run: "bun",
    image: "oven/bun",
  },
  deno: {
    label: "Deno",
    url: "https://docs.deno.com/runtime/getting_started/installation/",
    run: "deno run -A",
    image: "denoland/deno",
  },
}

/** Only npm comes with Node.js, Bun and Deno have their own package manager */
function managerCommand({ runtime, packageManager }: LaunchBot) {
  if (runtime !== "node") return runtime
  return packageManager === "npm" ? "npm" : `npx --yes ${packageManager}`
}

/** Files that let someone who never opened a terminal start the bot */
export function launchKit(bot: LaunchBot, files: ProjectFile[]): ProjectFile[] {
  const { permissions, intents, database } = launchInfo(files)
  const runtime = RUNTIMES[bot.runtime] ?? RUNTIMES.node
  const manager = managerCommand(bot)
  const settings = {
    runtime: bot.runtime,
    permissions,
    intents,
    database,
    install: `${manager} install`,
    start: `${manager} ${manager === "deno" ? "task" : "run"} start`,
  }
  const command = runtime.run.split(" ")[0]

  return [
    {
      path: "launch/start.mjs",
      content: startScript.replace(
        "const bot = {}",
        () => `const bot = ${JSON.stringify(settings, null, 2)}`,
      ),
    },
    {
      path: "start.bat",
      content: [
        "@echo off",
        'cd /d "%~dp0"',
        `where ${command} >nul 2>nul`,
        "if errorlevel 1 (",
        `  echo ${runtime.label} is missing. Install it from the page that opens, then start this file again.`,
        `  start "" "${runtime.url}"`,
        "  pause",
        "  exit /b 1",
        ")",
        `${runtime.run} launch\\start.mjs %*`,
        "pause",
        "",
      ].join("\r\n"),
    },
    {
      path: "start.sh",
      content: `#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v ${command} >/dev/null 2>&1; then
  echo "${runtime.label} is missing. Install it, then start this file again:"
  echo "${runtime.url}"
  exit 1
fi
exec ${runtime.run} launch/start.mjs "$@"
`,
    },
    {
      path: "START-HERE.txt",
      content: `${bot.name}
${"=".repeat(bot.name.length)}

1. Install ${runtime.label}: ${runtime.url}
2. Windows: double-click start.bat
   macOS and Linux: open a terminal, type "sh " (with the space),
   drop the start.sh file in the window and press Enter
3. Follow the questions in the window

The full guide, with the hosting, is on the page of your bot:
https://bot-ts.ghom.fr/app
`.replaceAll("\n", "\r\n"),
    },
  ]
}
