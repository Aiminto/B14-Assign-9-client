import Link from "next/link"
import { Search } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { ServiceCard } from "@/components/service-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { publicQuery } from "@/lib/api"
import {
  PAGE_SIZE,
  SERVICE_CATEGORIES,
  SORT_OPTIONS,
} from "@/lib/constants"
import type { Service } from "@/lib/types"
import { cn } from "@/lib/utils"

interface BrowsePageProps {
  searchParams: Promise<{
    search?: string
    category?: string
    location?: string
    sort?: string
    page?: string
  }>
}

/**
 * Browse Services — the public catalogue.
 *
 * Filtering happens server-side against `GET /api/services`, which only ever
 * returns approved + active listings, so what renders here is exactly what a
 * customer is allowed to book.
 */
export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const params = await searchParams

  const search = params.search?.trim() ?? ""
  const category = params.category ?? ""
  const location = params.location?.trim() ?? ""
  const sort = params.sort ?? ""
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1)

  const query: Record<string, string | number> = { page, limit: PAGE_SIZE }
  if (search) query.search = search
  if (category) query.category = category
  if (location) query.location = location
  if (sort) query.sort = sort

  let services: Service[] = []
  let totalPages = 0
  let total = 0
  let failed = false

  try {
    const data = await publicQuery<{
      services: Service[]
      total: number
      pages: number
    }>("/services", query)
    services = data.services ?? []
    total = data.total ?? 0
    totalPages = data.pages ?? 0
  } catch {
    failed = true
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Browse services
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
          Find your perfect wedding vendor
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Search by name, narrow it down by category and location, then sort by
          price to fit your budget.
        </p>
      </div>

      {/* ------------------------------------------------------- filters */}
      <form
        method="GET"
        action="/browse-services"
        className="mt-8 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="search">Search by name</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="search"
                name="search"
                defaultValue={search}
                placeholder="e.g. Golden Hour Films"
                className="pl-8"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              defaultValue={location}
              placeholder="e.g. Brooklyn"
            />
          </div>

          {/* Native selects keep the GET form working without JS. */}
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              defaultValue={category}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              <option value="">All categories</option>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sort">Sort by price</Label>
            <select
              id="sort"
              name="sort"
              defaultValue={sort}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button type="submit">Apply filters</Button>
          <Link
            href="/browse-services"
            className="inline-flex h-7 items-center rounded-lg px-2.5 text-[0.8rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* -------------------------------------------------------- results */}
      <div className="mt-8">
        {failed ? (
            <EmptyState
              icon={Search}
              title="We couldn't load services"
              description="The marketplace didn't respond. Please try again in a moment."
              action={
                <Link href="/browse-services" className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
                  Retry
                </Link>
              }
            />
          ) : services.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No services match your search"
              description="Try a different keyword, category or location — or clear the filters to see everything."
              action={
                <Link
                  href="/browse-services"
                  className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
                >
                  Clear filters
                </Link>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
                {total} service{total === 1 ? "" : "s"} found
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>

              {totalPages > 1 && <Pagination page={page} pages={totalPages} />}
            </>
          )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- pagination */

function Pagination({ page, pages }: { page: number; pages: number }) {
  const hrefFor = (target: number) => {
    const search = new URLSearchParams()
    search.set("page", String(target))
    return `/browse-services?${search.toString()}`
  }

  const window = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pages || Math.abs(p - page) <= 2
  )

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-2"
      aria-label="Pagination"
    >
      {page > 1 && (
        <Link
          href={hrefFor(page - 1)}
          className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          Previous
        </Link>
      )}
      {window.map((p, index) => (
        <span key={p} className="flex items-center gap-2">
          {index > 0 && window[index - 1] !== p - 1 && (
            <span className="text-sm text-muted-foreground">…</span>
          )}
          <Link
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-lg text-sm font-medium transition-colors",
              p === page
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background hover:bg-muted"
            )}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link
          href={hrefFor(page + 1)}
          className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
          Next
        </Link>
      )}
    </nav>
  )
}
