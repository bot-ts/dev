import type { Metadata, Viewport } from "next"
import { Figtree, Gabarito, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import type { PropsWithChildren } from "react"
import { Providers } from "@/app/providers"
import { siteDescription, siteName, siteUrl } from "@/lib/site"
import { cn } from "@/lib/utils"

const sans = Figtree({ subsets: ["latin"], variable: "--font-sans" })
const display = Gabarito({ subsets: ["latin"], variable: "--font-display" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} - Custom Discord bots from a description`,
    template: `%s - ${siteName}`,
  },
  description: siteDescription,
  icons: {
    icon: { url: "/icon.svg", type: "image/svg+xml" },
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
}

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html
      lang="en"
      className={cn(sans.variable, display.variable, mono.variable)}
      suppressHydrationWarning
    >
      <body className="min-h-svh font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
