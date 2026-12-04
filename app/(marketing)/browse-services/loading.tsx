import { ServiceGridSkeleton } from "@/components/skeletons"
import { PAGE_SIZE } from "@/lib/constants"

/** Loading state while the browse page resolves its query. */
export default function BrowseLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="h-3 w-32 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-9 w-full max-w-xl animate-pulse rounded bg-muted" />
      <div className="mt-3 h-5 w-full max-w-lg animate-pulse rounded bg-muted" />

      <div className="mt-8 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              <div className="h-8 w-full animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <ServiceGridSkeleton count={PAGE_SIZE} />
      </div>
    </div>
  )
}
