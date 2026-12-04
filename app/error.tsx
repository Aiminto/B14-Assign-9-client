"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * Route-level error boundary.
 *
 * Renders inside the layout that threw, so the navbar stays usable and the
 * user can retry the render instead of hard-reloading the tab.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-7" aria-hidden />
        </span>

        <h1 className="mt-6 font-heading text-2xl font-semibold">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          We hit an unexpected error while loading this page. Retrying usually
          fixes it — if it keeps happening, the data source may be offline.
        </p>

        {error.digest && (
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw aria-hidden />
            Try again
          </Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            Go home
          </Button>
        </div>
      </div>
    </div>
  )
}
