"use client"

import { useSession } from "@/lib/auth-client"
import { dashboardRoot, normalizeUser, type CurrentUser } from "@/lib/user"

export interface AppSession {
  /** Normalized signed-in user, or `null` when signed out. */
  user: CurrentUser | null
  /** Better Auth is still resolving the session cookie. */
  isLoading: boolean
  isAuthenticated: boolean
  /** Dashboard root for the current role (only when authenticated). */
  dashboardRoot: string | null
  /** Re-reads the session from the server. */
  refresh: () => void
}

/**
 * Session access for Client Components.
 *
 * The value updates synchronously with Better Auth's own cache, so the navbar
 * swaps between its public and authenticated state the instant a sign-in,
 * sign-up or sign-out completes — no full page reload required.
 */
export function useAppSession(): AppSession {
  const { data, isPending, refetch } = useSession()
  const raw = data?.user
  const user = raw ? normalizeUser(raw) : null

  return {
    user,
    isLoading: isPending,
    isAuthenticated: Boolean(user),
    dashboardRoot: user ? dashboardRoot(user.role) : null,
    refresh: () => refetch(),
  }
}
