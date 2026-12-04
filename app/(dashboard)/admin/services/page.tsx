import Link from "next/link"
import { Search, ShieldCheck } from "lucide-react"

import { Pagination } from "@/components/dashboard/pagination"
import { PageHeader } from "@/components/dashboard/page-header"
import { ServiceActions } from "@/components/dashboard/service-actions"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/empty-state"
import { AppImage } from "@/components/image-with-fallback"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CATEGORY_VALUES,
  SERVICE_CATEGORIES,
  SERVICE_STATUSES,
  formatPrice,
} from "@/lib/constants"
import { authedSearchParams } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Service, ServiceListPayload } from "@/lib/types"

interface AdminServicesPageProps {
  searchParams: Promise<{
    search?: string
    status?: string
    category?: string
    page?: string
  }>
}

/**
 * Manage Services — the moderation queue.
 *
 * Reads `GET /api/services/all`, which unlike the public catalogue has no
 * visibility filter, so pending and rejected listings show up here (and only
 * here). Filters and paging live in the URL.
 */
export default async function AdminServicesPage({ searchParams }: AdminServicesPageProps) {
  await requireRole("admin")
  const params = await searchParams

  const search = params.search?.trim() ?? ""
  const status = SERVICE_STATUSES.includes(params.status as never) ? params.status : ""
  const category = CATEGORY_VALUES.includes(params.category as never) ? params.category : ""
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1)

  const query: Record<string, string | number> = { page, limit: 20 }
  if (search) query.search = search
  if (status) query.status = status
  if (category) query.category = category

  let services: Service[] = []
  let totalPages = 0
  let total = 0
  let failed = false

  try {
    const data = await authedSearchParams<ServiceListPayload>("/services/all", query)
    services = data.services ?? []
    totalPages = data.pages ?? 0
    total = data.total ?? 0
  } catch {
    failed = true
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Services"
        description="Approve, reject or remove listings. Only approved and active services appear on Browse Services."
      />

      {/* ------------------------------------------------------- filters */}
      <form
        method="GET"
        action="/admin/services"
        className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5 xl:col-span-2">
            <Label htmlFor="service-search">Search by name</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="service-search"
                name="search"
                defaultValue={search}
                placeholder="e.g. Golden Lens"
                className="pl-8"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-status">Status</Label>
            <select
              id="service-status"
              name="status"
              defaultValue={status}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              <option value="">All statuses</option>
              {SERVICE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-category">Category</Label>
            <select
              id="service-category"
              name="category"
              defaultValue={category}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              <option value="">All categories</option>
              {SERVICE_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button type="submit">Apply filters</Button>
          <Link
            href="/admin/services"
            className="inline-flex h-7 items-center rounded-lg px-2.5 text-[0.8rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* --------------------------------------------------------- list */}
      {failed ? (
        <EmptyState
          icon={ShieldCheck}
          title="We couldn't load services"
          description="The admin API didn't respond. Please try again in a moment."
          action={
            <Link
              href="/admin/services"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Retry
            </Link>
          }
        />
      ) : services.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No services match"
          description="Adjust the search, status or category filter to see other listings."
          action={
            <Link
              href="/admin/services"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Clear filters
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {total} listing{total === 1 ? "" : "s"} found
          </p>

          <ul className="space-y-3">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10 sm:w-24">
                    <AppImage
                      fill
                      src={service.images?.[0]}
                      alt={service.serviceName}
                      sizes="96px"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-heading font-semibold">
                        {service.serviceName}
                      </h2>
                      <StatusBadge status={service.status} />
                      {!service.isActive && <StatusBadge status="inactive" />}
                    </div>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {service.category} · {service.location} ·{" "}
                      {formatPrice(service.price)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Badge variant="outline">
                        {service.vendor?.businessName || service.vendor?.name || "Unknown vendor"}
                      </Badge>
                      {service.status === "approved" && service.isActive && (
                        <Badge className="bg-sage text-white">Visible publicly</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <ServiceActions service={service} />
                </div>
              </li>
            ))}
          </ul>

          <Pagination page={page} pages={totalPages} />
        </>
      )}
    </div>
  )
}
