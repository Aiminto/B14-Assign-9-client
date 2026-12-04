"use client"

import Link from "next/link"
import { useState } from "react"
import { CalendarCheck, ExternalLink, Eye, MapPin, Search, XCircle } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/empty-state"
import { AppImage } from "@/components/image-with-fallback"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RowsSkeleton } from "@/components/skeletons"
import { useApi } from "@/hooks/use-api"
import { api, errorMessage } from "@/lib/api"
import { BOOKING_STATUSES, formatEventDate, formatDate } from "@/lib/constants"
import type { Booking } from "@/lib/types"
import { BookingDetails } from "./booking-details"

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All bookings" },
  ...BOOKING_STATUSES.map((status) => ({ value: status, label: status })),
]

/**
 * "My Bookings" — every request this customer has sent. Cancelling is offered
 * for pending requests only; the API independently rejects any other state
 * with a 409, so a stale button can never corrupt a processed request.
 */
export default function CustomerBookingsPage() {
  const [status, setStatus] = useState("")
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [toCancel, setToCancel] = useState<Booking | null>(null)
  const [details, setDetails] = useState<Booking | null>(null)

  const path = status ? `/bookings/customer?status=${status}` : "/bookings/customer"
  const { data, isLoading, error, refetch } = useApi<{ bookings: Booking[] }>(path)

  const bookings = data?.bookings ?? []

  async function confirmCancel() {
    if (!toCancel) return
    setPendingId(toCancel.id)
    try {
      await api.patch<{ booking: Booking }>(`/bookings/${toCancel.id}/cancel`)
      toast.success("Booking request cancelled.")
      setToCancel(null)
      refetch()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not cancel that request."))
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Every request you've sent, with its status and the vendor's reply."
        actions={
          <Link href="/browse-services" className={buttonVariants({ variant: "outline" })}>
            <Search aria-hidden />
            Find more vendors
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-48">
          <Select value={status} onValueChange={(value) => setStatus(value ?? "")}>
            <SelectTrigger aria-label="Filter by status">
              <SelectValue placeholder="All bookings" />
            </SelectTrigger>
            <SelectContent>
              {FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.value === ""
                    ? item.label
                    : item.label.charAt(0).toUpperCase() + item.label.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {!isLoading && !error && (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {isLoading ? (
        <RowsSkeleton rows={4} />
      ) : error ? (
        <EmptyState
          icon={CalendarCheck}
          title="We couldn't load your bookings"
          description={error}
          action={
            <Button variant="outline" onClick={refetch}>
              Try again
            </Button>
          }
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={status ? "No bookings with that status" : "You haven't sent a request yet"}
          description={
            status
              ? "Switch the filter to see the rest of your requests."
              : "Find a vendor you love and send a booking request with your date and venue."
          }
          action={
            status ? (
              <Button variant="outline" onClick={() => setStatus("")}>
                Show all bookings
              </Button>
            ) : (
              <Link href="/browse-services" className={buttonVariants()}>
                Browse services
              </Link>
            )
          }
        />
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => {
            const isPending = booking.status === "pending"
            const busy = pendingId === booking.id

            return (
              <li
                key={booking.id}
                className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
              >
                <div className="flex flex-wrap items-start gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10 sm:size-24">
                    <AppImage
                      fill
                      src={booking.service?.images?.[0]}
                      alt={booking.service?.serviceName ?? "Service"}
                      sizes="96px"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-heading font-semibold">
                          {booking.service?.serviceName ?? "Service"}
                        </h2>
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
                          with {booking.vendor?.businessName || booking.vendor?.name || "a vendor"}
                          {typeof booking.service?.price === "number" && (
                            <> · {booking.service.price} USD</>
                          )}
                        </p>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>

                    <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Event date</dt>
                        <CalendarCheck className="size-4 shrink-0 text-primary" aria-hidden />
                        <dd>{formatEventDate(booking.eventDate)}</dd>
                      </div>
                      <div className="flex min-w-0 items-center gap-2">
                        <dt className="sr-only">Location</dt>
                        <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                        <dd className="truncate">{booking.eventLocation}</dd>
                      </div>
                      <div className="text-muted-foreground">
                        <dt className="inline">Sent: </dt>
                        <dd className="inline">{formatDate(booking.createdAt)}</dd>
                      </div>
                      {booking.status !== "pending" && (
                        <div className="text-muted-foreground">
                          <dt className="inline">Status: </dt>
                          <dd className="inline">{booking.status}</dd>
                        </div>
                      )}
                    </dl>

                    {booking.message && (
                      <p className="mt-3 rounded-xl bg-muted/50 p-3 text-sm whitespace-pre-line text-muted-foreground">
                        {booking.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDetails(booking)}
                  >
                    <Eye aria-hidden />
                    View details
                  </Button>
                  <Link
                    href={`/services/${booking.serviceId}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <ExternalLink aria-hidden />
                    View service
                  </Link>
                  {isPending && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10"
                      disabled={busy}
                      onClick={() => setToCancel(booking)}
                    >
                      <XCircle aria-hidden />
                      Cancel request
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={toCancel !== null}
        onOpenChange={(open) => {
          if (!open) setToCancel(null)
        }}
        title="Cancel this request?"
        description="Only pending requests can be cancelled. The vendor will no longer see it as awaiting a reply."
        confirmLabel="Cancel request"
        onConfirm={confirmCancel}
      />

      <BookingDetails
        booking={details}
        onOpenChange={(open) => {
          if (!open) setDetails(null)
        }}
        onCancelRequest={(booking) => {
          setDetails(null)
          setToCancel(booking)
        }}
      />
    </div>
  )
}
