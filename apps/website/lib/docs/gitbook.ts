const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const attribute = (attributes: string, name: string) =>
  attributes.match(new RegExp(`${name}="([^"]*)"`))?.[1]

/**
 * Turns GitBook blocks into HTML wrappers separated by blank lines,
 * so that their content is still parsed as markdown.
 */
export function transformGitbook(
  markdown: string,
  resolveTitle: (url: string) => string,
): string {
  let tabGroup = 0
  let tab = 0
  let inContentRef = false
  const output: string[] = []

  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(/^\s*\{%\s*([\w-]+)\s*(.*?)\s*%}\s*$/)

    if (!match) {
      if (!inContentRef) output.push(line)
      continue
    }

    const [, tag, attributes] = match
    let html = ""

    switch (tag) {
      case "hint": {
        const style = attribute(attributes, "style") ?? "info"
        html = `<div class="gb-hint gb-hint-${escapeHtml(style)}">`
        break
      }
      case "tabs":
        tabGroup++
        tab = 0
        html = '<div class="gb-tabs">'
        break
      case "tab": {
        const id = `tabs-${tabGroup}-${tab}`
        const checked = tab === 0 ? " checked" : ""
        const title = escapeHtml(attribute(attributes, "title") ?? "")
        tab++
        html = `<input type="radio" name="tabs-${tabGroup}" id="${id}"${checked}><label for="${id}">${title}</label><div class="gb-tab">`
        break
      }
      case "code": {
        const title = attribute(attributes, "title")
        html = `<div class="gb-code">${title ? `<div class="gb-code-title">${escapeHtml(title)}</div>` : ""}`
        break
      }
      case "content-ref": {
        const url = attribute(attributes, "url") ?? ""
        inContentRef = true
        html = `<div class="gb-ref"><a href="${escapeHtml(url)}">${escapeHtml(resolveTitle(url))} →</a></div>`
        break
      }
      case "endcontent-ref":
        inContentRef = false
        break
      case "endhint":
      case "endtabs":
      case "endtab":
      case "endcode":
        html = "</div>"
        break
    }

    output.push("", html, "")
  }

  return output.join("\n")
}
