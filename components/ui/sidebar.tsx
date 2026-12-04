"use client"

import * as React from "react"
import { Menu } from "lucide-react"
import { cn } from "cn"

/**
 * Minimal sidebar primitives.
 *
 * This module never existed in the repo's history, so it is implemented here
 * as a small, self-contained set that satisfies what the dashboard layout and
 * `Dashboarsidebar` consume: a provider that tracks open/closed state, an
 * `<aside>` shell, and menu atoms.
 *
 * `SidebarMenuButton` accepts Base UI's `render` prop (the sidebar passes
 * `<Link />`), cloning the element so navigation stays a real anchor.
 */

interface SidebarContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("Sidebar components must be used inside <SidebarProvider>")
  }
  return context
}

function SidebarProvider({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [open, setOpen] = React.useState(true)
  const value = React.useMemo<SidebarContextValue>(
    () => ({ open, setOpen, toggle: () => setOpen((current) => !current) }),
    [open]
  )

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-provider"
        data-state={open ? "open" : "closed"}
        className={cn("flex min-h-svh w-full", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function SidebarTrigger({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const { toggle, open } = useSidebar()

  return (
    <button
      type="button"
      data-slot="sidebar-trigger"
      aria-expanded={open}
      aria-label={open ? "Close sidebar" : "Open sidebar"}
      onClick={toggle}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    >
      <Menu className="size-4" aria-hidden />
    </button>
  )
}

function Sidebar({
  children,
  className,
  ...props
}: React.ComponentProps<"aside">) {
  const { open } = useSidebar()

  return (
    <aside
      data-slot="sidebar"
      data-state={open ? "open" : "closed"}
      inert={!open}
      className={cn(
        "sticky top-0 flex h-svh shrink-0 flex-col border-r border-border bg-card transition-[width,margin] duration-200 ease-out",
        open ? "w-64" : "-ml-64 w-64",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", className)}
      {...props}
    />
  )
}

function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("border-t border-border p-3", className)}
      {...props}
    />
  )
}

function SidebarGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn("flex flex-col gap-1 p-2", className)}
      {...props}
    />
  )
}

function SidebarMenu({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn("list-none", className)}
      {...props}
    />
  )
}

interface SidebarMenuButtonProps extends React.ComponentProps<"button"> {
  /** Element to render in place of the default `<button>` (e.g. `<Link />`). */
  render?: React.ReactElement<{
    className?: string
    children?: React.ReactNode
  }>
  isActive?: boolean
}

function SidebarMenuButton({
  render,
  isActive = false,
  className,
  children,
  ...props
}: SidebarMenuButtonProps) {
  const classes = cn(
    "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    isActive
      ? "bg-primary/5 text-primary"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
    className
  )

  if (render) {
    return React.cloneElement(render, {
      className: cn(classes, render.props.className),
      children: (
        <>
          {children}
          {render.props.children}
        </>
      ),
    } as Partial<unknown> & React.Attributes)
  }

  return (
    <button
      type="button"
      data-slot="sidebar-menu-button"
      data-active={isActive || undefined}
      className={classes}
      {...props}
    >
      {children}
    </button>
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
}
