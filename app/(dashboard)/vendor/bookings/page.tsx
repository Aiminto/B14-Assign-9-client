"use client"

import { useState } from "react"
import { CheckCircle2, Inbox, MapPin, XCircle } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/empty-state"
import { AppImage } from "@/components/image-with-fallback"
import { Button } from "@/components/ui/button"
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

const FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All requests" },
  ...BOOKING_STATUSES.map((status) => ({ value: status, label: status })),
]

/**
 * Vendor inbox: every request sent to one of this vendor's listings, newest
 * first. Accept / reject only render for `pending` rows — the API answers
 * 409 for anything already processed, and this vendor owns none of the
 * others' bookings.
 */
export default function VendorBookingsPage() {
  const [status, setStatus] = useState("")
  const [pendingId, setPendingId] = useState<string | null>(null)

  const path = status ? `/bookings/vendor?status=${status}` : "/bookings/vendor"
  const { data, isLoading, error, refetch } = useApi<{ bookings: Booking[] }>(path)

  const bookings = data?.bookings ?? []

  async function decide(booking: Booking, action: "accept" | "reject") {
    setPendingId(booking.id)
    try {
      await api.patch<{ booking: Booking }>(`/bookings/${booking.id}/${action}`)
      toast.success(
        action === "accept"
          ? `Request accepted — ${booking.customer?.name ?? "the couple"} has been notified.`
          : "Request rejected."
      )
      refetch()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not update that request."))
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Requests"
        description="Requests from couples, with their date, venue and message. Accept or reject anything still pending."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-52">
          <Select value={status} onValueChange={(value) => setStatus(value ?? "")}>
            <SelectTrigger aria-label="Filter by status">
              <SelectValue placeholder="All requests" />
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
            {bookings.length} request{bookings.length === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {isLoading ? (
        <RowsSkeleton rows={4} />
      ) : error ? (
        <EmptyState
          icon={Inbox}
          title="We couldn't load your requests"
          description={error}
          action={
            <Button variant="outline" onClick={refetch}>
              Try again
            </Button>
          }
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={status ? "No requests with that status" : "No booking requests yet"}
          description={
            status
              ? "Switch the filter to see the rest."
              : "When a couple requests one of your listings, it lands here with their date and venue."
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
                className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10">
                      <AppImage
                        fill
                        src={booking.service?.images?.[0]}
                        alt=""
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-heading font-semibold">
                        {booking.service?.serviceName ?? "Service"}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {booking.customer?.name ?? "A couple"} ·{" "}
                        {booking.customer?.email}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-muted-foreground">Event date</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                      {formatEventDate(booking.eventDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Location</dt>
                    <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-medium">
                      <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
                      <span className="truncate">{booking.eventLocation}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Received</dt>
                    <dd className="mt-0.5 text-sm font-medium">
                      {formatDate(booking.createdAt)}
                    </dd>
                  </div>
                </dl>

                {booking.message && (
                  <p className="mt-3 rounded-xl bg-muted/50 p-3 text-sm whitespace-pre-line text-muted-foreground">
                    {booking.message}
                  </p>
                )}

                {isPending && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => decide(booking, "reject")}
                    >
                      <XCircle aria-hidden />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy}
                      className="bg-sage text-white hover:bg-sage/90"
                      onClick={() => decide(booking, "accept")}
                    >
                      <CheckCircle2 aria-hidden />
                      Accept
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
