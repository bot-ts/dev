"use server"

import { signIn, signOut } from "@/lib/auth"
import { safeCallbackUrl } from "@/lib/callback-url"

export async function signInAction(
  provider: "discord" | "github",
  callbackUrl: string,
) {
  await signIn(provider, { redirectTo: safeCallbackUrl(callbackUrl) })
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" })
}
