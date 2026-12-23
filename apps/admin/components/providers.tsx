"use client"

import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { ThemeProvider, useTheme } from "next-themes"
import type * as React from "react"
import { useEffect, useState } from "react"
import { Toaster, toast } from "sonner"
import { api } from "@/lib/api"
import { errorMessage } from "@/lib/format"

let tokenLogin: Promise<unknown> | null = null

function consumeUrlToken() {
  if (tokenLogin) return tokenLogin

  const url = new URL(window.location.href)
  const token = url.searchParams.get("token")

  if (!token) {
    tokenLogin = Promise.resolve()
  } else {
    url.searchParams.delete("token")
    window.history.replaceState(null, "", url)
    tokenLogin = api
      .login(token)
      .catch((error: unknown) => toast.error(errorMessage(error)))
  }

  return tokenLogin
}

function ThemedToaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Toaster
      theme={resolvedTheme === "light" ? "light" : "dark"}
      position="bottom-right"
      richColors
    />
  )
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [client] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({
          onError: (error) => {
            toast.error(errorMessage(error))
          },
        }),
        defaultOptions: { queries: { retry: 1, staleTime: 5000 } },
      }),
  )

  useEffect(() => {
    consumeUrlToken().finally(() => setReady(true))
  }, [])

  return (
    <ThemeProvider attribute="class" defaultTheme="dark">
      <QueryClientProvider client={client}>
        {ready && children}
        <ThemedToaster />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
