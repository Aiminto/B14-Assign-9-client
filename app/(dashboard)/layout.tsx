import { BlockedScreen } from "@/components/dashboard/blocked-screen"
import { DashboardShell } from "@/components/dashboard/shell"
import { requireSession } from "@/lib/session"

/**
 * Shared dashboard layout.
 *
 * Runs the authoritative session check for every dashboard URL; the per-role
 * layouts beneath it narrow access to a single role, so manually editing the
 * path can never reach another role's data.
 */
export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireSession()

  if (user.isBlocked) {
    return <BlockedScreen email={user.email} />
  }

  return <DashboardShell>{children}</DashboardShell>
}
