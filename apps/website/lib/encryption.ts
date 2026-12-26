import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto"

const ALGORITHM = "aes-256-gcm"
const IV_LENGTH = 12
const TAG_LENGTH = 16

function keyOf(secret: string | undefined) {
  if (!secret) throw new Error("AUTH_SECRET is not set")
  return Buffer.from(
    hkdfSync("sha256", secret, "", "bot.ts provider token", 32),
  )
}

/** The key comes from AUTH_SECRET, so a copy of the database is not enough to read the value */
export function encrypt(text: string, secret = process.env.AUTH_SECRET) {
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGORITHM, keyOf(secret), iv)
  const content = Buffer.concat([cipher.update(text, "utf8"), cipher.final()])

  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString("base64url")
}

/** Null when the value was changed or encrypted with another secret */
export function decrypt(value: string, secret = process.env.AUTH_SECRET) {
  const key = keyOf(secret)
  const data = Buffer.from(value, "base64url")

  try {
    const decipher = createDecipheriv(
      ALGORITHM,
      key,
      data.subarray(0, IV_LENGTH),
      { authTagLength: TAG_LENGTH },
    )
    decipher.setAuthTag(data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH))

    return Buffer.concat([
      decipher.update(data.subarray(IV_LENGTH + TAG_LENGTH)),
      decipher.final(),
    ]).toString("utf8")
  } catch {
    return null
  }
}
