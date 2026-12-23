"use client"

import { Button } from "@/components/ui/button"

export default function AppError({ reset }: { reset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <Button onClick={reset}>Try again</Button>
    </div>
  )
}
