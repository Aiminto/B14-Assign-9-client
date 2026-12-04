import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Inbox,
  Search,
  XCircle,
} from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { buttonVariants } from "@/components/ui/button"
import { formatEventDate, formatDate } from "@/lib/constants"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Booking, CustomerStats } from "@/lib/types"

/**
 * Customer overview — request totals by status plus the most recent bookings,
 * so a couple can see where every enquiry stands at a glance.
 */
export default async function CustomerOverviewPage() {
  await requireRole("customer")

  let stats: CustomerStats | null = null
  let recent: Booking[] = []
  let statsFailed = false
  let bookingsFailed = false

  const [statsResult, bookingsResult] = await Promise.allSettled([
    authedQuery<CustomerStats>("/stats/overview"),
    authedQuery<{ bookings: Booking[] }>("/bookings/customer"),
  ])

  if (statsResult.status === "fulfilled") {
    stats = statsResult.value
  } else {
    statsFailed = true
  }

  if (bookingsResult.status === "fulfilled") {
    recent = (bookingsResult.value.bookings ?? []).slice(0, 5)
  } else {
    bookingsFailed = true
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="Every booking request you've sent, and where it currently stands."
        actions={
          <Link href="/browse-services" className={buttonVariants()}>
            <Search aria-hidden />
            Find a vendor
          </Link>
        }
      />

      {/* -------------------------------------------------------- stats */}
      {statsFailed ? (
        <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
          We couldn&apos;t load your statistics right now.{" "}
          <Link
            href="/customer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Try again
          </Link>
        </div>
      ) : !stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Requests"
            value={stats.totalRequests}
            icon={Inbox}
            hint="Everything you've sent"
          />
          <StatCard
            label="Pending"
            value={stats.pendingBookings}
            icon={CalendarClock}
            tone="gold"
            hint="Waiting on a vendor"
          />
          <StatCard
            label="Accepted"
            value={stats.acceptedBookings}
            icon={CalendarCheck}
            tone="sage"
            hint="Confirmed bookings"
          />
          <StatCard
            label="Rejected"
            value={stats.rejectedBookings}
            icon={XCircle}
            tone="lavender"
            hint="Not moving forward"
          />
        </div>
      )}

      {/* ------------------------------------------------------ recent */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold">Recent requests</h2>
          <Link
            href="/customer/bookings"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all bookings
          </Link>
        </div>

        <div className="mt-4">
          {bookingsFailed ? (
            <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
              Your bookings couldn&apos;t be loaded.
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No booking requests yet"
              description="Browse approved vendors and send your first request — you can track it right here."
              action={
                <Link href="/browse-services" className={buttonVariants()}>
                  Browse services
                  <ArrowRight aria-hidden />
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {recent.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {booking.service?.serviceName ?? "A service"} with{" "}
                      <span className="text-primary">
                        {booking.vendor?.businessName || booking.vendor?.name || "a vendor"}
                      </span>
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {formatEventDate(booking.eventDate)} · {booking.eventLocation} ·
                      sent {formatDate(booking.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}
