import { redirect } from "next/navigation"

import { requireSession } from "@/lib/session"
import type { Role } from "@/lib/constants"

/**
 * Server-side role gate placed in each dashboard's layout.
 *
 * Combined with `requireSession` in the parent layout, this is what stops a
 * customer who edits the URL to `/admin` from ever seeing admin UI — they are
 * redirected to their own dashboard root instead.
 */
export async function RoleGate({
  role,
  children,
}: {
  role: Role
  children: React.ReactNode
}) {
  const user = await requireSession()

  if (user.isBlocked) {
    redirect("/blocked")
  }

  if (user.role !== role) {
    const home = user.role === "admin" ? "/admin" : user.role === "vendor" ? "/vendor" : "/customer"
    redirect(home)
  }

  return <>{children}</>
}
