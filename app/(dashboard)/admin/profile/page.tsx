import { PageHeader } from "@/components/dashboard/page-header"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { User } from "@/lib/types"

/** Admin profile settings — display details only; role stays server-owned. */
export default async function AdminProfilePage() {
  await requireRole("admin")
  const { user } = await authedQuery<{ user: User }>("/users/me")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Your administrator display details. Privileges are assigned by the system, not edited here."
      />
      <ProfileForm user={user} />
    </div>
  )
}
