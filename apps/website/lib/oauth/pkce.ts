import { createHash, randomBytes, timingSafeEqual } from "node:crypto"

export const randomToken = () => randomBytes(32).toString("base64url")

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex")

export const s256 = (verifier: string) =>
  createHash("sha256").update(verifier).digest("base64url")

export const isCodeChallenge = (value: string) =>
  /^[A-Za-z0-9_-]{43}$/.test(value)

export function verifyPkce(verifier: string, challenge: string) {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return false

  return safeEqual(s256(verifier), challenge)
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)

  return left.length === right.length && timingSafeEqual(left, right)
}
