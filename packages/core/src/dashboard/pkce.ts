import crypto from "node:crypto"

export function createVerifier(): string {
  return crypto.randomBytes(48).toString("base64url")
}

/**
 * S256 code challenge, see RFC 7636
 */
export function createChallenge(verifier: string): string {
  return crypto.createHash("sha256").update(verifier).digest("base64url")
}
