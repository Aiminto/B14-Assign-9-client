import { SignJWT } from "jose"

/**
 * Mints the HS256 JWT that `assign-9-server` verifies.
 *
 * Shared by the `/api/token` route handler (browser-driven) and the server
 * helpers in `lib/server-api.ts`, so there is exactly one place that defines
 * the claims: `sub`, `iss: "wedplan"`, `aud: "wedplan"`, 24h expiry.
 *
 * The API never trusts these claims for authorization — it re-reads `role`
 * and `isBlocked` from MongoDB on every request.
 */

export interface TokenClaims {
  userId: string
  role?: string
  isBlocked?: boolean
}

export async function mintToken({
  userId,
  role,
  isBlocked,
}: TokenClaims): Promise<string> {
  if (isBlocked) {
    throw new Error("Blocked accounts cannot receive API tokens.")
  }

  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is not configured.")
  }

  return new SignJWT({ role: role ?? "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer("wedplan")
    .setAudience("wedplan")
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(new TextEncoder().encode(secret))
}
