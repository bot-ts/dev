import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-3xl font-bold">404 - Page not found</h1>
      <img
        src="/svg/not-found.svg"
        alt=""
        className="max-h-80 max-w-full rounded-full bg-white/90"
      />
      <Button asChild>
        <Link href="/">Back home</Link>
      </Button>
    </div>
  )
}
