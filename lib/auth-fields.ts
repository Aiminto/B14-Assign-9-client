/**
 * Extra `user` columns Better Auth persists for WedPlan.
 *
 * One definition, three consumers:
 *  - `lib/auth.ts` registers them on the server (`user.additionalFields`),
 *  - `lib/auth-client.ts` infers them so `authClient.signUp.email` accepts
 *    and types them,
 *  - the sign-up form reads `UserRole` / `USER_ROLE_LABELS` for the picker.
 */

/** Every role a WedPlan account can hold. */
export const USER_ROLES = ["customer", "vendor", "admin"] as const

export type UserRole = (typeof USER_ROLES)[number]

export const PUBLIC_USER_ROLES = ["customer", "vendor"] as const

export type PublicUserRole = (typeof PUBLIC_USER_ROLES)[number]

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value)
}

export function isPublicUserRole(value: unknown): value is PublicUserRole {
  return (
    typeof value === "string" &&
    (PUBLIC_USER_ROLES as readonly string[]).includes(value)
  )
}

/**
 * Registered as `user.additionalFields` in `lib/auth.ts`.
 *
 * The public sign-up flow may request customer or vendor, but only the
 * server-side create hook assigns `role`; generic user updates cannot set it.
 */
export const userAdditionalFields = {
  role: {
    type: "string" as const,
    required: false,
    defaultValue: "customer",
    input: false,
  },
  registrationRole: {
    type: "string" as const,
    required: false,
    defaultValue: "customer",
    input: true,
    returned: false,
    transform: {
      input: (value: unknown) =>
        isPublicUserRole(value) ? value : "customer",
    },
  },
  /**
   * Read-only account flag — `input: false` keeps it out of every client
   * payload (sign-up / update can never set it), while declaring it is what
   * makes Better Auth include it on `session.user`; the dashboard layout
   * reads it to dead-end blocked accounts before any data loads.
   */
  isBlocked: {
    type: "boolean" as const,
    required: false,
    defaultValue: false,
    input: false,
  },
}
