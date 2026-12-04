import Link from "next/link"
import { notFound } from "next/navigation"
import {
  BadgeCheck,
  CalendarDays,
  Eye,
  MapPin,
  PencilRuler,
} from "lucide-react"

import { AppImage } from "@/components/image-with-fallback"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { requireSession } from "@/lib/session"
import { authedQuery } from "@/lib/server-api"
import { categoryMeta, formatPrice } from "@/lib/constants"
import type { Service } from "@/lib/types"
import { BookingForm } from "./booking-form"

/**
 * Portfolio photography cropped from the client's reference screenshots and
 * stored in `public/gallery`. Shown alongside the vendor's own uploads so a
 * listing never renders as an empty grid.
 */
const PORTFOLIO = [
  "/gallery/gown-1.png",
  "/gallery/gown-2.png",
  "/gallery/gown-3.png",
  "/gallery/gown-4.png",
] as const

const DETAIL_SHOTS = [
  "/gallery/detail-1.png",
  "/gallery/detail-2.png",
  "/gallery/detail-3.png",
] as const

interface ServiceDetailsPageProps {
  params: Promise<{ id: string }>
}

/**
 * Service details — private.
 *
 * Unauthenticated visitors are redirected to sign-in (also enforced by
 * `proxy.ts`), then the service is fetched *with* the caller's JWT so the
 * `optionalAuth` route can resolve listings that are not publicly visible
 * (a vendor's own pending service, an admin's moderation view).
 */
export default async function ServiceDetailsPage({
  params,
}: ServiceDetailsPageProps) {
  const user = await requireSession()
  const { id } = await params

  let service: Service | null = null
  let loadError: string | null = null

  try {
    const data = await authedQuery<{ service: Service }>(
      `/services/${encodeURIComponent(id)}`
    )
    service = data.service ?? null
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load"
    if (/not found/i.test(message) || /404/.test(message)) notFound()
    loadError = message
  }

  if (!service) {
    if (loadError) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="font-heading text-2xl font-semibold">
            We couldn&apos;t load this service
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
          <Link
            href="/browse-services"
            className={`${buttonVariants({ variant: "outline" })} mt-6`}
          >
            Back to browse
          </Link>
        </div>
      )
    }
    notFound()
  }

  const meta = categoryMeta(service.category)
  const vendor = service.vendor
  const isOwnService = vendor?.id === user.id
  const bookable =
    user.role === "customer" &&
    service.status === "approved" &&
    service.isActive &&
    !isOwnService

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/browse-services" className="hover:text-primary">
          Browse Services
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{service.serviceName}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* ------------------------------------------------------ gallery */}
        <div className="lg:col-span-3">
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/10">
            <AppImage
              fill
              src={service.images?.[0]}
              alt={service.serviceName}
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
            {service.images?.length > 1 && (
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
                <Eye className="size-3.5" aria-hidden />
                {service.images.length} photos
              </span>
            )}
          </div>

          {service.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {service.images.slice(1, 6).map((src, index) => (
                <div
                  key={`${src}-${index}`}
                  className="relative aspect-square overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10"
                >
                  <AppImage fill src={src} alt="" sizes="120px" />
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <h2 className="font-heading text-lg font-semibold">
              About this service
            </h2>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {service.description}
            </p>
          </div>

          {/* ---------------------------------------------------- portfolio */}
          <div className="mt-8 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-lg font-semibold">
                Recent work
              </h2>
              <p className="text-xs text-muted-foreground">
                A sample from this vendor&apos;s portfolio
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PORTFOLIO.map((src) => (
                <div
                  key={src}
                  className="relative aspect-3/4 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10"
                >
                  <AppImage
                    fill
                    src={src}
                    alt=""
                    sizes="(max-width: 640px) 50vw, 25vw"
                  />
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              {DETAIL_SHOTS.map((src) => (
                <div
                  key={src}
                  className="relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10"
                >
                  <AppImage
                    fill
                    src={src}
                    alt=""
                    sizes="(max-width: 640px) 33vw, 20vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------- sidebar */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{meta?.label ?? service.category}</Badge>
              <Badge
                variant={service.isActive ? "default" : "outline"}
                className={service.isActive ? "bg-sage text-white" : ""}
              >
                {service.isActive ? "Available" : "Unavailable"}
              </Badge>
              {service.status === "pending" && (
                <Badge variant="outline">Pending review</Badge>
              )}
              {service.status === "rejected" && (
                <Badge variant="destructive">Rejected</Badge>
              )}
            </div>

            <h1 className="mt-3 font-heading text-2xl leading-tight font-semibold sm:text-3xl">
              {service.serviceName}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
              {service.location}
            </p>

            <p className="mt-4 font-heading text-3xl font-semibold text-primary">
              {formatPrice(service.price)}
            </p>

            <div className="mt-5 border-t border-border pt-5">
              {vendor ? (
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-foreground">
                    {(vendor.name || "?").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                      {vendor.businessName || vendor.name}
                      {vendor.subscriptionPlan === "premium" && (
                        <BadgeCheck
                          className="size-4 shrink-0 text-gold"
                          aria-label="Premium vendor"
                        />
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {vendor.name}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Vendor details unavailable.
                </p>
              )}
            </div>
          </div>

          {/* ---------------------------------------------------- booking */}
          {user.role === "customer" ? (
            bookable ? (
              <BookingForm serviceId={service.id} />
            ) : (
              <div className="rounded-2xl border border-dashed bg-card/60 p-6 text-sm text-muted-foreground">
                {isOwnService
                  ? "This is one of your own services, so it can't be booked."
                  : service.status !== "approved" || !service.isActive
                    ? "This service isn't open for booking right now."
                    : "Only customer accounts can send booking requests."}
              </div>
            )
          ) : (
            <div className="rounded-2xl border border-dashed bg-card/60 p-6 text-sm text-muted-foreground">
              {user.role === "admin"
                ? "Admin accounts don't submit booking requests — use Manage Services to review this listing."
                : "Vendors can't book their own listings. Sign in with a customer account to request this service."}
            </div>
          )}

          <div className="flex items-start gap-3 rounded-2xl bg-lavender-soft/70 p-5 text-sm">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-muted-foreground">
              Send your event date and venue — the vendor replies with an
              accept or reject, and you can cancel while the request is still
              pending.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-sage-soft/70 p-5 text-sm">
            <PencilRuler className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p className="text-muted-foreground">
              Listing managed by WedPlan&apos;s review team. Only approved and
              active services appear publicly.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
