import { File, Folder } from "lucide-react"
import Link from "next/link"
import { useTranslate } from "@/components/i18n/I18nProvider"
import { cn } from "@/lib/utils"

interface Node {
  directories: Map<string, Node>
  files: { name: string; path: string }[]
}

function buildTree(paths: string[]) {
  const root: Node = { directories: new Map(), files: [] }

  for (const path of paths) {
    const parts = path.split("/")
    let node = root

    for (const part of parts.slice(0, -1)) {
      let child = node.directories.get(part)

      if (!child) {
        child = { directories: new Map(), files: [] }
        node.directories.set(part, child)
      }

      node = child
    }

    node.files.push({ name: parts[parts.length - 1], path })
  }

  return root
}

function Level({
  node,
  prefix,
  selected,
  href,
  onNavigate,
}: {
  node: Node
  prefix: string
  selected: string
  href: (path: string) => string
  onNavigate?: () => unknown
}) {
  return (
    <ul className={cn(prefix && "ml-3 border-l pl-2")}>
      {[...node.directories]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, child]) => {
          const path = `${prefix}${name}/`

          return (
            <li key={name}>
              <details
                open={path.startsWith("src/") || selected.startsWith(path)}
              >
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-md px-2 py-2.5 hover:bg-accent md:py-1">
                  <Folder className="size-3.5 shrink-0 text-muted-foreground" />
                  {name}
                </summary>
                <Level
                  node={child}
                  prefix={path}
                  selected={selected}
                  href={href}
                  onNavigate={onNavigate}
                />
              </details>
            </li>
          )
        })}
      {node.files
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((file) => (
          <li key={file.path}>
            <Link
              href={href(file.path)}
              scroll={false}
              onClick={onNavigate}
              aria-current={file.path === selected ? "page" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2 py-2.5 hover:bg-accent md:py-1",
                file.path === selected &&
                  "bg-primary/10 font-medium text-primary",
              )}
            >
              <File className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate" title={file.name}>
                {file.name}
              </span>
            </Link>
          </li>
        ))}
    </ul>
  )
}

export const FileTree = ({
  paths,
  selected,
  href,
  onNavigate,
}: {
  paths: string[]
  selected: string
  href: (path: string) => string
  onNavigate?: () => unknown
}) => {
  const t = useTranslate()

  return (
    <nav aria-label={t("Files")} className="text-sm">
      <Level
        node={buildTree(paths)}
        prefix=""
        selected={selected}
        href={href}
        onNavigate={onNavigate}
      />
    </nav>
  )
}
