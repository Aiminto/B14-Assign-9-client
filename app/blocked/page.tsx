import { redirect } from "next/navigation"

import { BlockedScreen } from "@/components/dashboard/blocked-screen"
import { requireSession } from "@/lib/session"
import { dashboardRoot } from "@/lib/user"

export default async function BlockedPage() {
  const user = await requireSession()
  if (!user.isBlocked) redirect(dashboardRoot(user.role))

  return <BlockedScreen email={user.email} />
}
