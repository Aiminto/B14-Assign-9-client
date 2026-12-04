"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { LogOut, Menu, X } from "lucide-react"

import { Logo } from "@/components/logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useAppSession } from "@/hooks/use-app-session"
import { useSignOut } from "@/hooks/use-sign-out"
import { ROLE_LABELS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { DASHBOARD_NAV, ROLE_BLURBS, ROLE_TITLES, type NavItem } from "./nav-config"

/**
 * Dashboard chrome: sticky top bar + role-aware sidebar (desktop) or sheet
 * (mobile), wrapping the page content.
 *
 * Navigation is derived from `useAppSession().user.role`, so a user only ever
 * sees their own role's links — while the authoritative role check runs
 * server-side in each dashboard layout.
 */
export function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { user } = useAppSession()
  const role = user?.role ?? "customer"
  const nav: NavItem[] = DASHBOARD_NAV[role]

  return (
    <div className="min-h-screen bg-muted/30">
      <TopBar nav={nav} />

      <div className="mx-auto flex w-full max-w-[1400px]">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 border-r border-border bg-card lg:block">
          <div className="flex h-full flex-col p-3">
            <div className="px-3 pt-3 pb-4">
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                {ROLE_TITLES[role]}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {ROLE_BLURBS[role]}
              </p>
            </div>

            <nav className="flex flex-1 flex-col gap-1" aria-label="Dashboard">
              {nav.map((item) => (
                <SideLink key={item.href} item={item} pathname={pathname} />
              ))}
            </nav>

            <div className="mt-auto border-t border-border pt-3">
              <Link
                href="/"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                ← Back to site
              </Link>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- top bar */

function TopBar({ nav }: { nav: NavItem[] }) {
  const pathname = usePathname()
  const router = useRouter()
  const signOut = useSignOut()
  const { user, isLoading } = useAppSession()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
          <Logo compact />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/")}
            className="hidden sm:inline-flex"
          >
            View site
          </Button>

          {isLoading ? (
            <span className="h-8 w-24 animate-pulse rounded-lg bg-muted" aria-hidden />
          ) : user ? (
            <div className="flex items-center gap-2">
              <div className="hidden flex-col items-end leading-tight sm:flex">
                <span className="max-w-40 truncate text-sm font-medium">
                  {user.name}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
              <Avatar className="size-8">
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback>{initials(user.name)}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="icon-sm" onClick={signOut} aria-label="Log out">
                <LogOut />
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => router.push("/sign-in")}>
              Sign In
            </Button>
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-border bg-background lg:hidden">
          <nav className="flex flex-col gap-1 p-4" aria-label="Dashboard mobile">
            {nav.map((item) => (
              <SideLink
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
            ))}
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              ← Back to site
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

function SideLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem
  pathname: string
  onNavigate?: () => void
}) {
  const active = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`)

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
