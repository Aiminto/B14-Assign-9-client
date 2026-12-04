import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { mintToken } from "@/lib/token"

/**
 * Mints the HS256 JWT that `assign-9-server` expects.
 *
 * The exchange is cookie-driven: the browser already holds the Better Auth
 * session cookie for this origin, so a same-origin GET is enough — there is no
 * way for another site to trigger it. The API verifies the signature and then
 * re-reads `role` / `isBlocked` from MongoDB, so the token's claims are never
 * trusted for authorization.
 */
export const dynamic = "force-dynamic"

interface TokenSessionUser {
  id: string
  role?: string
  isBlocked?: boolean
}

export async function GET(): Promise<Response> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) {
      return Response.json({ error: "Unauthenticated" }, { status: 401 })
    }

    const user = session.user as unknown as TokenSessionUser
    if (user.isBlocked) {
      return Response.json({ error: "Account blocked" }, { status: 403 })
    }

    const token = await mintToken({
      userId: user.id,
      role: user.role,
      isBlocked: user.isBlocked,
    })

    return Response.json({ token })
  } catch {
    return Response.json({ error: "Failed to issue token" }, { status: 500 })
  }
}
