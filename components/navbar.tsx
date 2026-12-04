"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  ChevronDown,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react"

import { useAppSession } from "@/hooks/use-app-session"
import { useSignOut } from "@/hooks/use-sign-out"
import { PUBLIC_NAV_LINKS } from "@/lib/constants"
import { dashboardRoot } from "@/lib/user"
import { cn } from "@/lib/utils"

/**
 * Site header.
 *
 * Self-contained on purpose: it only depends on `next/link`, `lucide-react`,
 * the session hooks and `lib/constants`, so it keeps rendering even while
 * other shared components are being rebuilt.
 *
 * The public links (Home, Browse Services) are always visible; the auth area
 * swaps between Sign In / Sign Up and the profile dropdown. Everything reads
 * from `useAppSession`, whose value tracks Better Auth's own cache, so the
 * bar updates the instant a sign-in, sign-up or sign-out completes — no page
 * reload required.
 *
 * Responsive behaviour: the full bar shows from `md` up, and a hamburger
 * toggles an expanding panel below the header on smaller screens.
 */
export function Navbar() {
  const pathname = usePathname()
  const signOut = useSignOut()
  const { user, isAuthenticated, isLoading } = useAppSession()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const mobileTriggerRef = useRef<HTMLButtonElement>(null)
  const mobilePanelRef = useRef<HTMLDivElement>(null)

  const closePanels = () => {
    setMobileOpen(false)
    setMenuOpen(false)
  }

  // Any navigation closes both panels — React's render-time adjustment
  // pattern, so it runs during the render that introduces the new pathname
  // instead of one frame later in an effect.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setMobileOpen(false)
    setMenuOpen(false)
  }

  // Pointer dismissal applies to both panels, without double-toggling triggers.
  useEffect(() => {
    if (!menuOpen && !mobileOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (menuOpen && !menuRef.current?.contains(target)) setMenuOpen(false)
      if (
        mobileOpen &&
        !mobilePanelRef.current?.contains(target) &&
        !mobileTriggerRef.current?.contains(target)
      ) {
        setMobileOpen(false)
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [menuOpen, mobileOpen])

  useEffect(() => {
    const breakpoint = window.matchMedia("(min-width: 768px)")
    const closeInactivePanel = () => {
      if (breakpoint.matches) setMobileOpen(false)
      else setMenuOpen(false)
    }
    breakpoint.addEventListener("change", closeInactivePanel)
    return () => breakpoint.removeEventListener("change", closeInactivePanel)
  }, [])

  // Escape closes whichever panel is open.
  useEffect(() => {
    if (!menuOpen && !mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      const desktop = window.matchMedia("(min-width: 768px)").matches
      if (desktop && menuOpen) {
        if (menuRef.current?.contains(document.activeElement)) {
          menuTriggerRef.current?.focus()
        }
        setMenuOpen(false)
      } else if (!desktop && mobileOpen) {
        mobileTriggerRef.current?.focus()
        setMobileOpen(false)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [menuOpen, mobileOpen])

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Brand onClick={closePanels} />

        {/* ---------------------------------------------------- desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {PUBLIC_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={closePanels}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-primary/5 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* ------------------------------------------------- desktop auth */}
        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <span
              className="h-8 w-28 animate-pulse rounded-lg bg-muted"
              aria-hidden
            />
          ) : isAuthenticated && user ? (
            <div
              className="relative"
              ref={menuRef}
              onBlur={(event) => {
                const nextTarget = event.relatedTarget
                if (
                  menuOpen &&
                  (!(nextTarget instanceof Node) ||
                    !event.currentTarget.contains(nextTarget))
                ) {
                  setMenuOpen(false)
                }
              }}
            >
              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-1.5 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Avatar src={user.image} name={user.name} className="size-7" />
                <span className="max-w-28 truncate font-medium">
                  {user.name}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform",
                    menuOpen && "rotate-180"
                  )}
                  aria-hidden
                />
              </button>

              {menuOpen && (
                <div
                  className="absolute top-full right-0 mt-2 w-60 origin-top-right animate-in overflow-hidden rounded-xl border border-border bg-popover shadow-lg duration-150 zoom-in-95 fade-in"
                >
                  <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                    <Avatar
                      src={user.image}
                      name={user.name}
                      className="size-9"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground uppercase">
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <div className="p-1">
                    <MenuItem
                      href={dashboardRoot(user.role)}
                      icon={LayoutDashboard}
                      onClick={() => setMenuOpen(false)}
                    >
                      Dashboard
                    </MenuItem>
                    <MenuItem
                      href="/profile"
                      icon={Settings}
                      onClick={() => setMenuOpen(false)}
                    >
                      Profile Settings
                    </MenuItem>
                  </div>

                  <div className="border-t border-border p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        void signOut()
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <LogOut className="size-4" aria-hidden />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up?role=customer"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* -------------------------------------------------- mobile toggle */}
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:hidden"
        >
          {mobileOpen ? (
            <X className="size-5" aria-hidden />
          ) : (
            <Menu className="size-5" aria-hidden />
          )}
        </button>
      </div>

      {/* ------------------------------------------------- mobile panel */}
      <div
        id="mobile-menu"
        ref={mobilePanelRef}
        inert={!mobileOpen}
        className={cn(
          "overflow-x-hidden overflow-y-auto border-t border-border bg-background transition-[max-height] duration-300 ease-out md:hidden",
          mobileOpen ? "max-h-[calc(100dvh_-_4rem)]" : "max-h-0"
        )}
      >
        <nav
          className="flex flex-col gap-1 px-4 py-4 sm:px-6"
          aria-label="Mobile"
        >
          {PUBLIC_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-primary/5 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-border px-4 py-4 sm:px-6">
          {isLoading ? (
            <span
              className="block h-9 w-full animate-pulse rounded-lg bg-muted"
              aria-hidden
            />
          ) : isAuthenticated && user ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 px-1 pb-1">
                <Avatar src={user.image} name={user.name} className="size-9" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <MobileAction
                href={dashboardRoot(user.role)}
                icon={LayoutDashboard}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </MobileAction>
              <MobileAction
                href="/profile"
                icon={Settings}
                onClick={() => setMobileOpen(false)}
              >
                Profile Settings
              </MobileAction>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  void signOut()
                }}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <LogOut className="size-4" aria-hidden />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/sign-up?role=customer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Sign Up
              </Link>
              <Link
                href="/sign-in"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------- internals */

function Brand({ onClick }: { onClick: () => void }) {
  return (
    <Link
      href="/"
      aria-label="WedPlan home"
      onClick={onClick}
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
        <Gem className="size-5" aria-hidden />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
          WedPlan
        </span>
        <span className="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Wedding Marketplace
        </span>
      </span>
    </Link>
  )
}

function Avatar({
  src,
  name,
  className,
}: {
  src: string | null
  name: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(src) && !failed

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-accent-foreground",
        className
      )}
    >
      {showImage ? (
        // Profile pictures come from ImgBB / Google and change per account,
        // so a plain <img> with a graceful fallback beats configuring every
        // host in next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src as string}
          alt=""
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-[11px] font-semibold">{initials(name)}</span>
      )}
    </span>
  )
}

function MenuItem({
  href,
  icon: Icon,
  children,
  onClick,
}: {
  href: string
  icon: typeof LayoutDashboard
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      {children}
    </Link>
  )
}

function MobileAction({
  href,
  icon: Icon,
  children,
  onClick,
}: {
  href: string
  icon: typeof LayoutDashboard
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      {children}
    </Link>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
