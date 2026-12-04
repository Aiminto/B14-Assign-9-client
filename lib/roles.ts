import type { UserRole } from "@/lib/auth-fields"

export type { UserRole } from "@/lib/auth-fields"

/**
 * Single source of truth for where each role belongs after authentication.
 * Both the client (sign-in / sign-up) and the server (dashboard guards) use
 * this map, so a role can never be routed differently.
 */
export const ROLE_DASHBOARD: Record<UserRole, string> = {
  customer: "/customer",
  vendor: "/vendor",
  admin: "/admin",
}

/** Used when an older account has no `role` stored yet. */
export const DEFAULT_ROLE: UserRole = "customer"

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(ROLE_DASHBOARD, value)
}

/** Normalises anything coming from the DB/session into a valid UserRole. */
export function toUserRole(value: unknown): UserRole {
  return isUserRole(value) ? value : DEFAULT_ROLE
}

/** Returns the dashboard path for a role value of unknown origin. */
export function dashboardForRole(value: unknown): string {
  return ROLE_DASHBOARD[toUserRole(value)]
}
