import { NextResponse, type NextRequest } from "next/server"

/**
 * Next.js 16 Proxy (formerly middleware) — optimistic route protection.
 *
 * Runs before the request is served and only inspects the Better Auth session
 * *cookie*; it does no database work, which is exactly what the Next docs
 * recommend for proxy. The authoritative check lives in the dashboard layouts
 * (`lib/session.ts`) and, ultimately, in the Express API's JWT middleware.
 */

const SESSION_COOKIE = "better-auth.session_token"

/** Route groups that must never render without a session cookie. */
const PROTECTED = [
  "/vendor",
  "/customer",
  "/admin",
  "/profile",
  "/payment",
  "/services",
]

function matches(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value)

  if (matches(pathname, PROTECTED) && !hasSession) {
    const url = request.nextUrl.clone()
    url.pathname = "/sign-in"
    url.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`
    return NextResponse.redirect(url)
  }

  // The auth screens are deliberately *not* gated: Sign In / Sign Up always
  // render, even while a stale session cookie is still on the browser. Role
  // resolution after a successful login happens in the sign-in / sign-up pages
  // (`dashboardForRole`), so there is no need to bounce through an intermediate
  // route any more.

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/vendor/:path*",
    "/customer/:path*",
    "/admin/:path*",
    "/profile",
    "/payment/:path*",
    "/services/:path*",
  ],
}
