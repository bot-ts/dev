const LOCAL_CALLBACK =
  /^http:\/\/(127\.0\.0\.1|localhost):([1-9]\d{0,4})\/api\/saas\/callback$/

/**
 * Only the callback of a dashboard running on the user's machine is accepted.
 * The raw string is matched, URL parsing would normalize lookalikes.
 */
export function isAllowedRedirectUri(value: unknown): value is string {
  if (typeof value !== "string") return false

  const match = LOCAL_CALLBACK.exec(value)

  return match !== null && Number(match[2]) <= 65535
}
