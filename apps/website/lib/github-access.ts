import { decrypt, encrypt } from "@/lib/encryption"
import type { PrismaClient } from "@/lib/generated/prisma/client"

export const GITHUB_IDENTITY_SCOPE = "read:user user:email"
/** Only asked to push a bot: it opens every repository of the user */
export const GITHUB_PUSH_SCOPE = `${GITHUB_IDENTITY_SCOPE} repo`

const canPush = (scope: string | null | undefined) =>
  scope?.split(/[\s,]+/).includes("repo") ?? false

/** A sign in only gives the identity and must not replace the token used to push */
export async function saveGitHubAccess(
  db: PrismaClient,
  account: {
    provider: string
    providerAccountId: string
    access_token?: string | null
    scope?: string | null
  },
) {
  if (
    account.provider !== "github" ||
    !account.access_token ||
    !canPush(account.scope)
  ) {
    return
  }

  await db.account.updateMany({
    where: {
      provider: account.provider,
      providerAccountId: account.providerAccountId,
    },
    data: {
      access_token: encrypt(account.access_token),
      scope: account.scope,
    },
  })
}

export async function findGitHubToken(db: PrismaClient, userId: string) {
  const account = await db.account.findFirst({
    where: { userId, provider: "github", access_token: { not: null } },
    orderBy: { updatedAt: "desc" },
    select: { access_token: true },
  })

  return account?.access_token ? decrypt(account.access_token) : null
}

export const forgetGitHubTokens = (db: PrismaClient, userId: string) =>
  db.account.updateMany({
    where: { userId, provider: "github" },
    data: { access_token: null, scope: null },
  })
