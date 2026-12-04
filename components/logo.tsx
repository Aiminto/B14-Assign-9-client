import Link from "next/link"
import { Gem } from "lucide-react"

import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  href?: string
  /** Hides the "WEDDING MARKETPLACE" tagline (used in compact contexts). */
  compact?: boolean
}

/** WedPlan wordmark — marmon tile + serif name + tagline. */
export function Logo({ className, href = "/", compact = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 outline-none", className)}
      aria-label="WedPlan home"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
        <Gem className="size-5" aria-hidden />
      </span>

      <span className="flex flex-col leading-none">
        <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
          WedPlan
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Wedding Marketplace
          </span>
        )}
      </span>
    </Link>
  )
}
