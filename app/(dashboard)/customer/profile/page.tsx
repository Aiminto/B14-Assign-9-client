import { PageHeader } from "@/components/dashboard/page-header"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { User } from "@/lib/types"

/** Customer profile settings — name and avatar. */
export default async function CustomerProfilePage() {
  await requireRole("customer")
  const { user } = await authedQuery<{ user: User }>("/users/me")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Keep your name and photo up to date — vendors see them on every request you send."
      />
      <ProfileForm user={user} />
    </div>
  )
}
