"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { cn } from "@/lib/utils"

interface PaginationProps {
  page: number
  pages: number
  className?: string
}

/**
 * Query-string pagination that preserves every other filter currently in the
 * URL, so paging through results never resets the search.
 */
export function Pagination({ page, pages, className }: PaginationProps) {
  if (pages <= 1) return null
  return (
    <Suspense fallback={null}>
      <PaginationInner page={page} pages={pages} className={className} />
    </Suspense>
  )
}

function PaginationInner({ page, pages, className }: PaginationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const hrefFor = (target: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(target))
    return `${pathname}?${params.toString()}`
  }

  const items = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pages || Math.abs(p - page) <= 1
  )

  return (
    <nav
      className={cn("mt-8 flex items-center justify-center gap-2", className)}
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

      {items.map((p, index) => (
        <span key={p} className="flex items-center gap-2">
          {index > 0 && items[index - 1] !== p - 1 && (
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
