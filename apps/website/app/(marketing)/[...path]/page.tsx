import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BotsPage, botsMetadata } from "@/components/site/BotsPage"
import { LandingPage } from "@/components/site/LandingPage"
import { LegalPage, legalMetadata } from "@/components/site/LegalPage"
import { PricingPage, pricingMetadata } from "@/components/site/PricingPage"
import { metadataOfUseCase, UseCasePage } from "@/components/site/UseCasePage"
import { legalPages } from "@/lib/legal"
import { landingMetadata, landings, sitePages } from "@/lib/marketing"
import { useCaseIds } from "@/lib/marketing/useCases/types"

type Props = { params: Promise<{ path: string[] }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  [...sitePages, ...legalPages]
    .filter(({ path }) => path !== "/")
    .map(({ path }) => ({ path: path.slice(1).split("/") }))

const find = async ({ params }: Props) => {
  const path = `/${(await params).path.join("/")}`
  const landing = landings.find((page) => page.path === path)
  if (landing) return { kind: "landing" as const, ...landing }

  const legal = legalPages.find((page) => page.path === path)
  if (legal) return { kind: "legal" as const, ...legal }

  const found = sitePages.find((page) => page.path === path)
  if (!found) return

  const { locale, page } = found
  if (page === "pricing") return { kind: "pricing" as const, locale }

  const id = useCaseIds.find((useCase) => page === `bots/${useCase}`)
  return id
    ? { kind: "useCase" as const, locale, id }
    : { kind: "bots" as const, locale }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props)

  switch (found?.kind) {
    case "landing":
      return landingMetadata(found.locale, found.page)
    case "pricing":
      return pricingMetadata(found.locale)
    case "bots":
      return botsMetadata(found.locale)
    case "useCase":
      return metadataOfUseCase(found.locale, found.id)
    case "legal":
      return legalMetadata(found)
    default:
      return {}
  }
}

export default async function SitePage(props: Props) {
  const found = await find(props)

  switch (found?.kind) {
    case "landing":
      return <LandingPage locale={found.locale} page={found.page} />
    case "pricing":
      return <PricingPage locale={found.locale} />
    case "bots":
      return <BotsPage locale={found.locale} />
    case "useCase":
      return <UseCasePage locale={found.locale} id={found.id} />
    case "legal":
      return <LegalPage locale={found.locale} id={found.id} />
    default:
      notFound()
  }
}
