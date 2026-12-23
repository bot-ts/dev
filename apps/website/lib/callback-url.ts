export const safeCallbackUrl = (url: unknown): string => {
  if (typeof url !== "string" || !url.startsWith("/")) return "/app"
  // Browsers treat "//host" and "/\host" as absolute URLs
  if (url.startsWith("//") || url.includes("\\")) return "/app"
  return url
}

export const signInUrl = (callbackUrl: string) =>
  `/signin?callbackUrl=${encodeURIComponent(safeCallbackUrl(callbackUrl))}`
