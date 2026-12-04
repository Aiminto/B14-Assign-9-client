import React from "react"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/Dashboarsidebar"
import { requireUnblockedSession } from "@/lib/session"

/**
 * Guards the whole `/dashboard` tree: only signed-in users get in, and the
 * sidebar is rendered for the role stored on the account (so it never shows
 * another role's menu while the client session is still loading).
 */
const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
    const user = await requireUnblockedSession()
    const role = user.role

    return (
        <SidebarProvider>
            <DashboardSidebar role={role} user={{ name: user.name, email: user.email }} />
            <main className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-3 border-b border-border px-4 py-2">
                    <SidebarTrigger />
                    <span className="text-sm text-muted-foreground capitalize">
                        {role} dashboard
                    </span>
                </div>
                <div className="flex-1 px-4 py-6 md:px-8">{children}</div>
            </main>
        </SidebarProvider>
    )
}

export default DashboardLayout