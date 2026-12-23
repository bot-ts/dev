import { type NextRequest, NextResponse } from "next/server"
import { signInUrl } from "@/lib/callback-url"

const sessionCookies = ["authjs.session-token", "__Secure-authjs.session-token"]

// Cheap redirect keeping the requested URL; the session is verified by requireUser
export function proxy(request: NextRequest) {
  if (sessionCookies.some((name) => request.cookies.has(name))) {
    return NextResponse.next()
  }

  const { pathname, search } = request.nextUrl

  return NextResponse.redirect(
    new URL(signInUrl(pathname + search), request.url),
  )
}

export const config = {
  // /app/api/** handles its own authentication (session or Bearer token)
  matcher: ["/app", "/app/((?!api/).*)"],
}
