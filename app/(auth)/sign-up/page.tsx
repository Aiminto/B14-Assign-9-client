import { isPublicUserRole } from "@/lib/auth-fields"
import { safeLocalPath } from "@/lib/safe-local-path"

import { SignUpForm } from "./sign-up-form"

interface SignUpPageProps {
  searchParams: Promise<{ role?: string; next?: string }>
}

/**
 * Sign-up entry point.
 *
 * The role picker can be preselected by the link that brought someone here —
 * `/sign-up?role=vendor` from "Become a Vendor", `/sign-up?role=customer`
 * from the navbar. Reading the query here, on the server, means the right
 * option is already checked in the very first paint rather than being swapped
 * in after hydration; anything unknown falls back to the default and the
 * picker stays fully interactive.
 */
export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams
  const role = params.role

  return (
    <SignUpForm
      initialRole={isPublicUserRole(role) ? role : "customer"}
      next={safeLocalPath(params.next)}
    />
  )
}
