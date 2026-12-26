import Link from "next/link"
import { parseBlocks, parseInline } from "@/lib/assistant/markdown"

/** Inline markdown: `code`, **strong** and [links](/docs) */
export const Inlines = ({ text }: { text: string }) =>
  parseInline(text).map((part, index) => {
    const key = `${index}${part.type}`

    if (part.type === "code") {
      return (
        <code
          key={key}
          className={`rounded bg-background px-1 ${part.text.length < 28 ? "whitespace-nowrap" : "break-words"}`}
        >
          {part.text}
        </code>
      )
    }
    if (part.type === "strong") return <strong key={key}>{part.text}</strong>
    if (part.type === "link") {
      const external = part.href.startsWith("http")
      return (
        <Link
          key={key}
          href={part.href}
          prefetch={false}
          target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}
          className="font-medium text-primary underline underline-offset-2"
        >
          {part.text}
        </Link>
      )
    }
    return part.text
  })

export const AssistantText = ({ text }: { text: string }) => (
  <div className="space-y-2.5">
    {parseBlocks(text).map((block, index) => {
      const key = `${index}${block.type}`

      if (block.type === "code") {
        return (
          <pre
            key={key}
            className="overflow-x-auto rounded-lg bg-background p-3 text-xs"
          >
            <code>{block.text}</code>
          </pre>
        )
      }
      if (block.type === "list") {
        const List = block.ordered ? "ol" : "ul"
        return (
          <List
            key={key}
            className={`space-y-1 pl-5 ${block.ordered ? "list-decimal" : "list-disc"}`}
          >
            {block.items.map((item) => (
              <li key={item}>
                <Inlines text={item} />
              </li>
            ))}
          </List>
        )
      }
      return (
        <p key={key}>
          <Inlines text={block.text} />
        </p>
      )
    })}
  </div>
)
