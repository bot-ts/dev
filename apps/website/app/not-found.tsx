import Link from "next/link"
import { LogoMark } from "@/components/site/Logo"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-brand p-6 text-center text-white">
      <LogoMark className="logo-awake size-32" />
      <h1 className="text-balance text-4xl font-extrabold sm:text-6xl">
        This page does not exist
      </h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          asChild
          size="lg"
          className="bg-white text-blue-700 hover:bg-white/90"
        >
          <Link href="/">Back home</Link>
        </Button>
        <Button
          asChild
          size="lg"
          className="bg-white/15 text-white hover:bg-white/25"
        >
          <Link href="/docs">Read the docs</Link>
        </Button>
      </div>
    </main>
  )
}
