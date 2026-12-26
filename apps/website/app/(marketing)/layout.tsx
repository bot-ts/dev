import type { PropsWithChildren } from "react"
import { Mascot } from "@/components/site/Mascot"

export default function MarketingLayout({ children }: PropsWithChildren) {
  return (
    <>
      {children}
      <Mascot />
    </>
  )
}
