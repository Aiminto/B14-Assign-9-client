import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "./auth"
import type { Role } from "./constants"
import { dashboardRoot, normalizeUser, type CurrentUser } from "./user"

export type { CurrentUser }

/**
 * Resolves the Better Auth session for the current request.
 *
 * Memoized with `React.cache`, so a layout and every page beneath it share a
 * single lookup. Returns `null` when nobody is signed in.
 */
export const getSessionUser = cache(async (): Promise<CurrentUser | null> => {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null
    return normalizeUser(session.user)
  } catch {
    return null
  }
})

/** Signed-in user, or a redirect to sign-in. Use in protected layouts/pages. */
export async function requireSession(): Promise<CurrentUser> {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")
  return user
}

export async function requireUnblockedSession(): Promise<CurrentUser> {
  const user = await requireSession()
  if (user.isBlocked) redirect("/blocked")
  return user
}

/**
 * Signed-in user restricted to `roles`.
 *
 * If someone opens another role's URL by hand they are sent to their *own*
 * dashboard root, which resolves the mismatch without a redirect loop.
 */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUnblockedSession()
  if (!roles.includes(user.role)) redirect(dashboardRoot(user.role))
  return user
}

export { dashboardRoot }
