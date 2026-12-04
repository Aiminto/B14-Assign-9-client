import { headers } from "next/headers"

import { API_URL } from "./constants"
import { mintToken } from "./token"
import type { ApiEnvelope } from "./types"

/**
 * Server-side fetches that need to act as the signed-in user.
 *
 * The public catalogue endpoints need no token, but detail routes such as
 * `GET /services/:id` use `optionalAuth` — a vendor viewing their own pending
 * service, or an admin, only resolves when a Bearer token is attached. This
 * module mints one for the current request using the Better Auth session.
 */

interface RawSessionUser {
  id: string
  role?: string
  isBlocked?: boolean
}

async function currentUserToken(): Promise<string | null> {
  try {
    // Imported lazily to keep this module out of the client bundle graph.
    const { auth } = await import("./auth")
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null

    const user = session.user as unknown as RawSessionUser
    if (user.isBlocked) return null
    return await mintToken({
      userId: user.id,
      role: user.role,
      isBlocked: user.isBlocked,
    })
  } catch {
    return null
  }
}

async function unwrap<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText || `Request failed (${res.status})`
    try {
      const json = (await res.json()) as { error?: string }
      if (json?.error) message = json.error
    } catch {
      /* keep status text */
    }
    throw new Error(message)
  }

  const payload = (await res.json()) as ApiEnvelope<T>
  if (payload && typeof payload === "object" && "success" in payload) {
    if (!payload.success) throw new Error(payload.error)
    return payload.data
  }
  return payload as T
}

/**
 * `fetch` against the Express API with the current user's JWT attached.
 * Falls back to an unauthenticated request when there is no session, which is
 * exactly how `optionalAuth` routes behave for visitors.
 */
export async function authedQuery<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = await currentUserToken()
  const url = `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`

  const headers = new Headers(init.headers)
  headers.set("cache", "no-store")
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(url, { ...init, headers })
  return unwrap<T>(res)
}

/** `authedQuery` with query params built from an object. */
export function authedSearchParams<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined | null> = {},
  init: RequestInit = {}
): Promise<T> {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return authedQuery<T>(query ? `${path}?${query}` : path, init)
}
