/** Account of a fake provider, carried by its codes and tokens */
export interface Identity {
  id: string
  name: string
  email: string
  expired?: boolean
  scope?: string
}

export const encodeIdentity = (identity: Identity) =>
  Buffer.from(JSON.stringify(identity)).toString("base64url")

export function decodeIdentity(token: string): Identity | undefined {
  try {
    return JSON.parse(Buffer.from(token, "base64url").toString())
  } catch {
    return undefined
  }
}
