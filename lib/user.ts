import type { Plan, Role } from "./constants"

/**
 * Shared normalization between the server (`lib/session.ts`) and the browser
 * (`hooks/use-app-session.ts`), so both sides hand components the exact same
 * `CurrentUser` shape regardless of how Better Auth serializes dates.
 */

/** Fields Better Auth returns on `session.user`, loosely typed. */
export interface RawUser {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
  isBlocked?: boolean | null
  businessName?: string | null
  subscriptionPlan?: string | null
  subscriptionExpiresAt?: string | Date | null
}

export interface CurrentUser {
  id: string
  name: string
  email: string
  image: string | null
  role: Role
  isBlocked: boolean
  businessName: string | null
  subscriptionPlan: Plan
  subscriptionExpiresAt: string | null
}

function toIso(value: string | Date | null | undefined): string | null {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString()
  return value
}

export function normalizeUser(raw: RawUser): CurrentUser {
  const role: Role = raw.role === "admin" || raw.role === "vendor" ? raw.role : "customer"
  const plan: Plan = raw.subscriptionPlan === "premium" ? "premium" : "free"

  return {
    id: raw.id,
    name: raw.name ?? "",
    email: raw.email ?? "",
    image: raw.image ?? null,
    role,
    isBlocked: raw.isBlocked === true,
    businessName: raw.businessName ?? null,
    subscriptionPlan: plan,
    subscriptionExpiresAt: toIso(raw.subscriptionExpiresAt),
  }
}

/** Dashboard root for a role — used by redirects and the nav config. */
export function dashboardRoot(role: Role): string {
  if (role === "admin") return "/admin"
  if (role === "vendor") return "/vendor"
  return "/customer"
}
