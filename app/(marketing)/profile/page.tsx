import { redirect } from "next/navigation"

import { ProfileForm } from "@/components/dashboard/profile-form"
import { authedQuery } from "@/lib/server-api"
import { getSessionUser } from "@/lib/session"
import type { User } from "@/lib/types"

/**
 * Standalone Profile Settings page reached from the navbar's "Profile" link.
 *
 * It sits outside the dashboard shell, so it is guarded here directly: no
 * session → sign-in, otherwise the same server-side read the dashboards use.
 */
export default async function ProfilePage() {
  const sessionUser = await getSessionUser()
  if (!sessionUser) redirect("/sign-in")

  const { user } = await authedQuery<{ user: User }>("/users/me")

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Your account
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
          Profile Settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Update how you appear across WedPlan. Role and subscription details are
          managed by the platform and can&apos;t be edited here.
        </p>
      </div>

      <div className="mt-8">
        <ProfileForm user={user} />
      </div>
    </div>
  )
}
