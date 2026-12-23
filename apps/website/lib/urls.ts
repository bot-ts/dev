import { siteUrl } from "@/lib/site"

/** Origin of this deployment, never derived from request headers */
export const baseUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production" ? siteUrl : "http://localhost:3000")

export const appUrl = (pathname: string) =>
  new URL(pathname, baseUrl()).toString()
