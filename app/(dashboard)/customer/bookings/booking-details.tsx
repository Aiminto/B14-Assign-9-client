"use client"

import Link from "next/link"
import { CalendarCheck, CalendarClock, MapPin, MessageSquare, Tag } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { AppImage } from "@/components/image-with-fallback"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { categoryMeta, formatEventDate, formatDate, formatPrice } from "@/lib/constants"
import type { Booking } from "@/lib/types"

interface BookingDetailsProps {
  /** `null` closes the dialog; the booking is what gets rendered. */
  booking: Booking | null
  onOpenChange: (open: boolean) => void
  /** Wired only while the request is pending — the API enforces the same rule. */
  onCancelRequest?: (booking: Booking) => void
}

/** Plain-language explanation of each status, shown under the badge. */
const STATUS_NOTES: Record<Booking["status"], string> = {
  pending:
    "Waiting on the vendor to accept or reject. You can cancel it while it's still pending.",
  accepted:
    "The vendor accepted this request — your date and venue are confirmed.",
  rejected:
    "The vendor declined this request. You're free to request another date or vendor.",
  cancelled: "You cancelled this request, so the vendor will not act on it.",
}

/**
 * Full read-only view of one booking request: service, vendor, event details,
 * your message and the vendor's reply. Only pending requests expose a cancel
 * action — `accepted`, `rejected` and `cancelled` rows are final.
 */
export function BookingDetails({
  booking,
  onOpenChange,
  onCancelRequest,
}: BookingDetailsProps) {
  const isPending = booking?.status === "pending"

  return (
    <Dialog open={booking !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {booking && (
          <>
            <DialogHeader>
              <DialogTitle>
                {booking.service?.serviceName ?? "Booking request"}
              </DialogTitle>
              <DialogDescription>
                Request sent {formatDate(booking.createdAt)}
              </DialogDescription>
            </DialogHeader>

            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
              <AppImage
                fill
                src={booking.service?.images?.[0]}
                alt={booking.service?.serviceName ?? "Service"}
                sizes="(max-width: 640px) 100vw, 512px"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={booking.status} />
              {booking.service?.category && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  <Tag className="size-3" aria-hidden />
                  {categoryMeta(booking.service.category)?.label ??
                    booking.service.category}
                </span>
              )}
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Vendor</dt>
                <dd className="mt-0.5 font-medium">
                  {booking.vendor?.businessName || booking.vendor?.name || "—"}
                  {booking.vendor?.name &&
                    booking.vendor.businessName &&
                    booking.vendor.name !== booking.vendor.businessName && (
                      <span className="block text-xs font-normal text-muted-foreground">
                        {booking.vendor.name}
                      </span>
                    )}
                </dd>
              </div>

              {typeof booking.service?.price === "number" && (
                <div>
                  <dt className="text-xs text-muted-foreground">Service price</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatPrice(booking.service.price)}
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-xs text-muted-foreground">Event date</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                  <CalendarCheck className="size-3.5 shrink-0 text-primary" aria-hidden />
                  {formatEventDate(booking.eventDate)}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted-foreground">Event location</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                  <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 whitespace-normal break-words">
                    {booking.eventLocation}
                  </span>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted-foreground">Booking request date</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                  <CalendarClock className="size-3.5 shrink-0 text-primary" aria-hidden />
                  {formatDate(booking.createdAt)}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted-foreground">Booking status</dt>
                <dd className="mt-0.5 font-medium capitalize">{booking.status}</dd>
              </div>
            </dl>

            {booking.message && (
              <div className="rounded-xl bg-muted/50 p-3 text-sm">
                <p className="flex items-center gap-1.5 font-medium">
                  <MessageSquare className="size-3.5 text-primary" aria-hidden />
                  Your message
                </p>
                <p className="mt-1.5 whitespace-pre-line text-muted-foreground">
                  {booking.message}
                </p>
              </div>
            )}

            <p className="rounded-xl bg-lavender-soft/70 p-3 text-xs leading-relaxed text-muted-foreground">
              {STATUS_NOTES[booking.status]}
            </p>

            <DialogFooter showCloseButton>
              <Link
                href={`/services/${booking.serviceId}`}
                className={buttonVariants({ variant: "outline" })}
              >
                View service
              </Link>
              {isPending && onCancelRequest && (
                <Button
                  variant="destructive"
                  onClick={() => onCancelRequest(booking)}
                >
                  Cancel request
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
