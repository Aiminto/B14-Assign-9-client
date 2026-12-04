import Link from "next/link"
import { BadgeCheck, MapPin } from "lucide-react"

import { AppImage } from "@/components/image-with-fallback"
import { buttonVariants } from "@/components/ui/button"
import { categoryMeta, formatPrice } from "@/lib/constants"
import type { Service } from "@/lib/types"
import { cn } from "@/lib/utils"

interface ServiceCardProps {
  service: Service
  className?: string
  /** Overrides the card link target (used by the vendor's own listings). */
  href?: string
}

/**
 * The single card used by the home page's featured grid and the browse page.
 * Shows image, name, category, price, location and the owning vendor.
 */
export function ServiceCard({ service, className, href }: ServiceCardProps) {
  const link = href ?? `/services/${service.id}`
  const meta = categoryMeta(service.category)
  const vendor = service.vendor

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5",
        className
      )}
    >
      <Link href={link} className="relative block aspect-4/3 overflow-hidden bg-muted" tabIndex={-1}>
        <AppImage
          fill
          src={service.images?.[0]}
          alt={service.serviceName}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3">
          <span className="inline-flex items-center rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur">
            {meta?.label ?? service.category}
          </span>
        </span>
        {!service.isActive && (
          <span className="absolute right-3 bottom-3 rounded-full bg-foreground/80 px-2.5 py-1 text-xs font-medium text-background">
            Unavailable
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate font-heading text-base font-semibold">
            <Link href={link} className="transition-colors hover:text-primary">
              {service.serviceName}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{service.location}</span>
          </p>
        </div>

        {vendor && (
          <div className="flex items-center gap-2 border-t border-border pt-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
              {(vendor.name || "?").charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              {vendor.businessName || vendor.name}
            </span>
            {vendor.subscriptionPlan === "premium" && (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold"
                title="Premium vendor"
              >
                <BadgeCheck className="size-3" aria-hidden />
                Premium
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="font-heading text-lg font-semibold text-primary">
            {formatPrice(service.price)}
          </span>
          <Link href={link} className={buttonVariants({ variant: "outline", size: "sm" })}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}
