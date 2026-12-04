import {
  CalendarCheck,
  CalendarClock,
  CreditCard,
  FileText,
  Inbox,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { Role } from "@/lib/constants"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  /** Match the path exactly (used for dashboard roots). */
  exact?: boolean
}

/**
 * Sidebar navigation per role. Order matters — it is the order items render
 * in both the desktop sidebar and the mobile sheet.
 */
export const DASHBOARD_NAV: Record<Role, NavItem[]> = {
  vendor: [
    { href: "/vendor", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/vendor/services", label: "My Services", icon: ListChecks },
    { href: "/vendor/services/new", label: "Add Service", icon: PlusCircle },
    { href: "/vendor/bookings", label: "Booking Requests", icon: Inbox },
    { href: "/vendor/subscription", label: "Subscription", icon: CreditCard },
    { href: "/vendor/profile", label: "Profile Settings", icon: Settings },
  ],
  customer: [
    { href: "/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/customer/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/users", label: "Manage Users", icon: Users },
    { href: "/admin/services", label: "Manage Services", icon: ShieldCheck },
    { href: "/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/admin/profile", label: "Profile Settings", icon: Settings },
  ],
}

export const ROLE_TITLES: Record<Role, string> = {
  vendor: "Vendor Dashboard",
  customer: "Customer Dashboard",
  admin: "Admin Dashboard",
}

export const ROLE_BLURBS: Record<Role, string> = {
  vendor: "Manage listings, requests and your subscription.",
  customer: "Track every booking request you've sent.",
  admin: "Moderate the marketplace end to end.",
}

/** Extra icons that pages reuse so imports stay in one place. */
export const DASHBOARD_ICONS = {
  Sparkles,
  FileText,
  UserRound,
  CalendarClock,
} satisfies Record<string, LucideIcon>
