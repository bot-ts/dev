import ts from "typescript"

const OPTION_METHOD = /^add[A-Z]\w*Option$/

function findBuild(node: ts.Node): ts.Node | undefined {
  if (
    (ts.isPropertyAssignment(node) || ts.isMethodDeclaration(node)) &&
    node.name.getText() === "build"
  ) {
    return node
  }
  return ts.forEachChild(node, findBuild)
}

/**
 * Discord refuses every command of a bot when one of them breaks these rules,
 * and neither the types nor the builders of discord.js see it.
 */
export function slashErrors(filepath: string, content: string) {
  if (!filepath.startsWith("src/slash/")) return []

  const source = ts.createSourceFile(
    filepath,
    content,
    ts.ScriptTarget.ESNext,
    true,
  )
  const build = findBuild(source)
  if (!build) return []

  const errors: string[] = []
  const holders = new Map<
    ts.Node,
    { position: number; name: string; required: boolean }[]
  >()

  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression)
    ) {
      const method = node.expression.name
      const argument = node.arguments[0]

      if (OPTION_METHOD.test(method.text) && argument) {
        const holder = ts.findAncestor(node, ts.isFunctionLike) ?? build
        const text = argument.getText()
        holders.set(holder, [
          ...(holders.get(holder) ?? []),
          {
            position: method.getStart(),
            name: /\.setName\(\s*["'`]([^"'`]*)/.exec(text)?.[1] ?? "?",
            required: /\.setRequired\(\s*true\s*\)/.test(text),
          },
        ])
      }

      if (argument && ts.isStringLiteralLike(argument)) {
        const { text } = argument
        if (
          method.text === "setName" &&
          (!/^[-_'\p{L}\p{N}]{1,32}$/u.test(text) ||
            text !== text.toLowerCase())
        ) {
          errors.push(
            `The option name "${text}" must be lowercase, without spaces, 32 characters at most`,
          )
        }
        if (
          method.text === "setDescription" &&
          (text.length < 1 || text.length > 100)
        ) {
          errors.push(
            `The description "${text.slice(0, 40)}" must have 1 to 100 characters`,
          )
        }
      }
    }

    ts.forEachChild(node, visit)
  }

  visit(build)

  for (const options of holders.values()) {
    options.sort((a, b) => a.position - b.position)

    const optional = options.findIndex((option) => !option.required)
    const misplaced = options.find(
      (option, index) => option.required && index > optional,
    )

    if (optional !== -1 && misplaced) {
      errors.push(
        `The required option "${misplaced.name}" must be added before the optional option "${options[optional].name}"`,
      )
    }

    if (options.length > 25) {
      errors.push("A command can have 25 options at most")
    }
  }

  return errors
}
