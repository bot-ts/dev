"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/form"
import { api } from "@/lib/api"

export default function LoginPage() {
  const [token, setToken] = useState("")
  const router = useRouter()
  const client = useQueryClient()
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, staleTime: 0 })
  const login = useMutation({
    mutationFn: api.login,
    onSuccess: () => {
      client.clear()
      router.replace("/")
    },
  })

  useEffect(() => {
    if (me.data?.authenticated && !me.isFetching) router.replace("/")
  }, [me.data, me.isFetching, router])

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Card className="w-full max-w-sm p-6">
        <h1 className="text-xl">
          <Logo />
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Paste the access token printed in your bot logs, or your{" "}
          <code>DASHBOARD_SECRET</code>.
        </p>
        <form
          className="mt-5 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            login.mutate(token.trim())
          }}
        >
          <label
            htmlFor="token"
            className="flex flex-col gap-1.5 text-sm font-medium"
          >
            Access token
            <Input
              id="token"
              type="password"
              autoComplete="current-password"
              required
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
          </label>
          {login.isError && (
            <p role="alert" className="text-sm text-destructive">
              {login.error.message}
            </p>
          )}
          <Button type="submit" disabled={login.isPending || !token.trim()}>
            {login.isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  )
}
