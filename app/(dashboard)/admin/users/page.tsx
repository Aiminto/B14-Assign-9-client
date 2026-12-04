import Link from "next/link"
import { Search, ShieldAlert, Users } from "lucide-react"

import { Pagination } from "@/components/dashboard/pagination"
import { PageHeader } from "@/components/dashboard/page-header"
import { UserActions } from "@/components/dashboard/user-actions"
import { EmptyState } from "@/components/empty-state"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ROLE_LABELS, ROLES, type Role } from "@/lib/constants"
import { authedSearchParams } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { User, UserListPayload } from "@/lib/types"

interface AdminUsersPageProps {
  searchParams: Promise<{
    search?: string
    role?: string
    page?: string
  }>
}

/**
 * Manage Users — server-rendered so search, role filtering and pagination
 * all live in the URL (and survive a refresh). Blocking happens in a client
 * component and calls `router.refresh()` to re-read the list.
 */
export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const admin = await requireRole("admin")
  const params = await searchParams

  const search = params.search?.trim() ?? ""
  const role = ROLES.includes(params.role as Role) ? params.role : ""
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1)

  const query: Record<string, string | number> = { page, limit: 20 }
  if (search) query.search = search
  if (role) query.role = role

  let users: User[] = []
  let totalPages = 0
  let total = 0
  let failed = false

  try {
    const data = await authedSearchParams<UserListPayload>("/users", query)
    users = data.users ?? []
    totalPages = data.pages ?? 0
    total = data.total ?? 0
  } catch {
    failed = true
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Users"
        description="Search every account, filter by role, and block or unblock anyone who misuses the marketplace."
      />

      {/* ------------------------------------------------------- filters */}
      <form
        method="GET"
        action="/admin/users"
        className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5 xl:col-span-2">
            <Label htmlFor="user-search">Search by name or email</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="user-search"
                name="search"
                defaultValue={search}
                placeholder="e.g. vera@example.com"
                className="pl-8"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="user-role">Role</Label>
            <select
              id="user-role"
              name="role"
              defaultValue={role}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              <option value="">All roles</option>
              {ROLES.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button type="submit">Apply</Button>
            <Link
              href="/admin/users"
              className="inline-flex h-8 items-center rounded-lg px-2.5 text-[0.8rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset
            </Link>
          </div>
        </div>
      </form>

      {/* -------------------------------------------------------- list */}
      {failed ? (
        <EmptyState
          icon={ShieldAlert}
          title="We couldn't load users"
          description="The admin API didn't respond. Please try again in a moment."
          action={
            <Link
              href="/admin/users"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Retry
            </Link>
          }
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No accounts match"
          description="Try a different name, email address or role filter."
          action={
            <Link
              href="/admin/users"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Clear filters
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {total} account{total === 1 ? "" : "s"} found
          </p>

          <ul className="space-y-3">
            {users.map((user) => (
              <li
                key={user.id}
                className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar className="size-11 shrink-0">
                    <AvatarImage src={user.image ?? undefined} alt={user.name} />
                    <AvatarFallback>{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 truncate font-medium">
                      {user.name}
                      {user.isBlocked && (
                        <Badge variant="destructive">Blocked</Badge>
                      )}
                      {user.id === admin.id && <Badge variant="outline">You</Badge>}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                      <Badge variant="outline">
                        {user.subscriptionPlan === "premium" ? "Premium" : "Free"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <UserActions user={user} currentUserId={admin.id} />
              </li>
            ))}
          </ul>

          <Pagination page={page} pages={totalPages} />
        </>
      )}
    </div>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
