import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LandingPage } from "@/components/site/LandingPage"
import { landingMetadata, landings } from "@/lib/marketing"

type Props = { params: Promise<{ path: string[] }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  landings
    .filter(({ path }) => path !== "/")
    .map(({ path }) => ({ path: path.slice(1).split("/") }))

const find = async ({ params }: Props) => {
  const path = `/${(await params).path.join("/")}`
  return landings.find((landing) => landing.path === path)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const landing = await find(props)
  return landing ? landingMetadata(landing.locale, landing.page) : {}
}

export default async function LocalizedLanding(props: Props) {
  const landing = await find(props)
  if (!landing) notFound()

  return <LandingPage locale={landing.locale} page={landing.page} />
}
