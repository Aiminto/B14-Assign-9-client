"use client"

import { useCallback } from "react"
import { useRouter } from "next/navigation"

import { invalidateToken } from "@/lib/api"
import { signOut } from "@/lib/auth-client"

/**
 * Signs out of Better Auth, drops the cached JWT and returns to the landing
 * page. `router.refresh()` is required so Server Components re-read the now
 * empty session cookie instead of serving the previous render.
 */
export function useSignOut() {
  const router = useRouter()

  return useCallback(async () => {
    try {
      await signOut()
    } catch {
      /* the cookie is cleared client-side either way */
    }

    invalidateToken()
    router.push("/")
    router.refresh()
  }, [router])
}
