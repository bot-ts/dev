import type { Question } from "@/lib/marketing/types"
import { siteName, siteUrl } from "@/lib/site"

const JsonLd = ({ data }: { data: Record<string, unknown> }) => (
  <script
    type="application/ld+json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON built from constants
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        ...data,
      }).replaceAll("<", "\\u003c"),
    }}
  />
)

export const ServiceJsonLd = ({ description }: { description: string }) => (
  <JsonLd
    data={{
      "@type": "SoftwareApplication",
      name: siteName,
      url: siteUrl,
      description,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      offers: [
        {
          "@type": "Offer",
          name: "One bot",
          price: "1.00",
          priceCurrency: "EUR",
        },
        {
          "@type": "Offer",
          name: "Pro",
          price: "5.00",
          priceCurrency: "EUR",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "5.00",
            priceCurrency: "EUR",
            unitCode: "MON",
          },
        },
      ],
    }}
  />
)

export const FaqJsonLd = ({ questions }: { questions: Question[] }) => (
  <JsonLd
    data={{
      "@type": "FAQPage",
      mainEntity: questions.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    }}
  />
)
