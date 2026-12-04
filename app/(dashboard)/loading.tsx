import { RowsSkeleton, StatCardSkeleton } from "@/components/skeletons"

/**
 * Dashboard-wide loading state.
 *
 * Every dashboard page starts with a heading, a row of statistics and a list,
 * so one skeleton covers all of them while the server-side API reads resolve.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy aria-label="Loading dashboard">
      <div>
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <StatCardSkeleton count={4} />
      <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      <RowsSkeleton rows={4} />
    </div>
  )
}
