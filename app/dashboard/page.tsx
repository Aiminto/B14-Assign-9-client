import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { dashboardForRole } from "@/lib/roles"

/** /dashboard is only a router: send each user to their own role dashboard. */
export default async function DashboardIndexPage() {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session) {
        redirect("/sign-in")
    }

    redirect(dashboardForRole(session.user.role))
}
