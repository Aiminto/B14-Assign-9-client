import { ServiceGridSkeleton } from "@/components/skeletons"

/** Loading state for the landing page's featured grid. */
export default function HomeLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="h-3 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-full max-w-lg animate-pulse rounded bg-muted" />
      <div className="mt-3 h-5 w-full max-w-md animate-pulse rounded bg-muted" />
      <div className="mt-8">
        <ServiceGridSkeleton count={6} />
      </div>
    </div>
  )
}
