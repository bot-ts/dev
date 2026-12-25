import { codeToHtml } from "shiki"

const languages: Record<string, string> = {
  ts: "typescript",
  js: "javascript",
  mjs: "javascript",
  json: "json",
  md: "markdown",
  mdc: "markdown",
  yml: "yaml",
  yaml: "yaml",
  ejs: "html",
  env: "dotenv",
}

export async function CodeViewer({
  path,
  content,
}: {
  path: string
  content: string
}) {
  const name = path.split("/").pop() ?? path
  const extension = name.split(".").pop() ?? ""
  const lang = name === "Dockerfile" ? "docker" : languages[extension]

  const html = await codeToHtml(content, {
    lang: content.length < 200_000 ? (lang ?? "text") : "text",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  })

  return (
    <div
      className="[&_pre]:max-h-[70svh] [&_pre]:overflow-auto [&_pre]:rounded-none [&_pre]:border-0 [&_pre]:bg-transparent"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: shiki escapes the file content
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
