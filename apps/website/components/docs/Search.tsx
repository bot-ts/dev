"use client"

import { useQuery } from "@tanstack/react-query"
import { Search as SearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { type SearchEntry, search } from "@/lib/docs/search"
import { cn } from "@/lib/utils"

const fetchIndex = async (): Promise<SearchEntry[]> => {
  const response = await fetch("/docs-search.json")
  if (!response.ok) throw new Error("Unable to load the search index")
  return response.json()
}

export const Search = () => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const { data, isError } = useQuery({
    queryKey: ["docs-search"],
    queryFn: fetchIndex,
    enabled: open,
    staleTime: Number.POSITIVE_INFINITY,
  })
  const results = search(data ?? [], query)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    setQuery("")
    router.push(href)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex h-10 w-full items-center gap-2 rounded-lg border border-input bg-background px-3 text-sm text-muted-foreground hover:bg-accent">
        <SearchIcon className="size-4" />
        Search docs…
        <kbd className="ml-auto hidden rounded border bg-background px-1.5 text-xs sm:inline">
          Ctrl K
        </kbd>
      </DialogTrigger>
      <DialogContent className="top-[20%] max-w-[calc(100vw-2rem)] translate-y-0 gap-3 p-4 sm:max-w-xl">
        <DialogTitle className="sr-only">Search the documentation</DialogTitle>
        <DialogDescription className="sr-only">
          Type to search, use the arrows to select a result
        </DialogDescription>
        <Input
          autoFocus
          value={query}
          placeholder="Search docs…"
          aria-label="Search docs"
          className="mt-6"
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault()
              setActive((i) => Math.min(i + 1, results.length - 1))
            } else if (event.key === "ArrowUp") {
              event.preventDefault()
              setActive((i) => Math.max(i - 1, 0))
            } else if (event.key === "Enter" && results[active]) {
              go(results[active].href)
            }
          }}
        />
        <ul className="max-h-80 overflow-y-auto">
          {results.map((result, i) => (
            <li key={result.href}>
              <button
                type="button"
                onClick={() => go(result.href)}
                onMouseMove={() => setActive(i)}
                className={cn(
                  "w-full rounded-md px-3 py-2 text-left",
                  i === active && "bg-accent",
                )}
              >
                <span className="text-sm font-medium">{result.title}</span>
                {result.section && (
                  <span className="ml-2 text-xs text-muted-foreground">
                    {result.section}
                  </span>
                )}
                <span className="block truncate text-xs text-muted-foreground">
                  {result.excerpt}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {isError && (
          <p className="text-sm text-destructive">Search is unavailable.</p>
        )}
        {query && data && results.length === 0 && (
          <p className="text-sm text-muted-foreground">No results.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
