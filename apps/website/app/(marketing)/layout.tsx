import type { PropsWithChildren } from "react"
import { Mascot } from "@/components/site/Mascot"
import { VisitCounter } from "@/components/site/VisitCounter"

export default function MarketingLayout({ children }: PropsWithChildren) {
  return (
    <>
      {children}
      <Mascot />
      <VisitCounter />
    </>
  )
}
