import { PageHeader } from "@/components/dashboard/page-header"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { User } from "@/lib/types"

/** Vendor profile settings — name, avatar and business name. */
export default async function VendorProfilePage() {
  await requireRole("vendor")
  const { user } = await authedQuery<{ user: User }>("/users/me")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        description="How couples see you on every listing. Your role and plan are managed by WedPlan."
      />
      <ProfileForm user={user} />
    </div>
  )
}
