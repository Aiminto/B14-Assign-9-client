"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { UserRole } from "@/lib/auth-fields"
import { DASHBOARD_NAV, type NavItem } from "@/components/dashboard/nav-config"
import { usePathname } from "next/navigation"
import Link from "next/link"

/**
 * Sidebar for the `/dashboard` shell.
 *
 * The menus come straight from `DASHBOARD_NAV` — the same config the main
 * `DashboardShell` uses — so every link points at a real route
 * (`/customer`, `/customer/bookings`, `/vendor/services`, …) and the two
 * navigations can never drift apart.
 */

/** The role's own page only matches itself; sub-pages match by prefix. */
function isItemActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

type DashboardSidebarProps = {
  role: UserRole
  user?: { name: string; email: string }
}

export function DashboardSidebar({ role, user }: DashboardSidebarProps) {
  const pathname = usePathname()
  const items = DASHBOARD_NAV[role]

  return (
    <div>
      <Sidebar>
        <SidebarHeader />
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    render={<Link href={item.href} />}
                    isActive={isItemActive(pathname, item)}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          {user && (
            <div className="truncate px-2 py-1.5 text-xs text-muted-foreground">
              <p className="truncate font-medium text-foreground">
                {user.name}
              </p>
              <p className="truncate">{user.email}</p>
            </div>
          )}
        </SidebarFooter>
      </Sidebar>
    </div>
  )
}
