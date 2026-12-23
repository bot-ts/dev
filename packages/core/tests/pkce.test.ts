import { describe, expect, test } from "bun:test"
import { createChallenge, createVerifier } from "../src/dashboard/pkce.js"

describe("PKCE", () => {
  test("computes the S256 challenge of the RFC 7636 example", () => {
    expect(createChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    )
  })

  test("generates a valid verifier", () => {
    const verifier = createVerifier()

    expect(verifier).toMatch(/^[\w-]{43,128}$/)
    expect(createVerifier()).not.toBe(verifier)
  })
})
