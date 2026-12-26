import { PrismaAdapter } from "@auth/prisma-adapter"
import NextAuth from "next-auth"
import type { Adapter } from "next-auth/adapters"
import Discord from "next-auth/providers/discord"
import GitHub from "next-auth/providers/github"
import { GITHUB_IDENTITY_SCOPE, saveGitHubAccess } from "@/lib/github-access"
import { prisma } from "@/lib/prisma"

const prismaAdapter = PrismaAdapter(prisma)

// The tokens given at the sign in are useless afterwards
const adapter: Adapter = {
  ...prismaAdapter,
  async linkAccount({ userId, type, provider, providerAccountId }) {
    await prisma.account.create({
      data: { userId, type, provider, providerAccountId },
    })
  },
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  providers: [
    // Discord sends the `iss` callback parameter, rejected without a matching issuer
    Discord({
      issuer: "https://discord.com",
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      authorization: { params: { scope: GITHUB_IDENTITY_SCOPE } },
    }),
  ],
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id
      return session
    },
  },
  events: {
    async signIn({ account }) {
      if (account) await saveGitHubAccess(prisma, account)
    },
  },
})
