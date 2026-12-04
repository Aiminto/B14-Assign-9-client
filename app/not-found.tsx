import Link from "next/link"
import { Compass, ArrowRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

/** Global 404 — reachable from any route, including the dashboard. */
export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
          <Compass className="size-7" aria-hidden />
        </span>

        <p className="mt-6 font-heading text-5xl font-semibold text-primary">404</p>
        <h1 className="mt-3 font-heading text-2xl font-semibold">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          The link may be out of date, the listing may have been removed, or the
          address simply has a typo in it.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants()}>
            Back to home
            <ArrowRight aria-hidden />
          </Link>
          <Link href="/browse-services" className={buttonVariants({ variant: "outline" })}>
            Browse services
          </Link>
        </div>
      </div>
    </div>
  )
}
