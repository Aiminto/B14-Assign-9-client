/** Loading state for the service details page. */
export default function ServiceDetailsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="h-4 w-56 animate-pulse rounded bg-muted" />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          <div className="aspect-4/3 w-full animate-pulse rounded-2xl bg-muted" />
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
          <div className="h-48 w-full animate-pulse rounded-2xl bg-muted" />
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="h-64 w-full animate-pulse rounded-2xl bg-muted" />
          <div className="h-72 w-full animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  )
}
