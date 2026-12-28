import type { PrismaClient } from "@/lib/generated/prisma/client"

/** "github:123,discord:456": identifiers given by the providers, never names */
export const parseAdminAccounts = (value = "") =>
  value
    .split(",")
    .map((account) => /^(github|discord):(\d+)$/.exec(account.trim()))
    .filter((match) => match !== null)
    .map(([, provider, providerAccountId]) => ({ provider, providerAccountId }))

/** Without configuration, nobody is */
export async function isAdmin(
  db: PrismaClient,
  userId: string,
  accounts = process.env.ADMIN_ACCOUNTS,
) {
  const allowed = parseAdminAccounts(accounts)
  if (!allowed.length) return false

  return Boolean(
    await db.account.findFirst({
      where: { userId, OR: allowed },
      select: { id: true },
    }),
  )
}
