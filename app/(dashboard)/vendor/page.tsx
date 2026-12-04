import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  Inbox,
  ListChecks,
  PlusCircle,
  Star,
} from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { buttonVariants } from "@/components/ui/button"
import { FREE_PLAN_SERVICE_LIMIT, formatDate, formatEventDate } from "@/lib/constants"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Booking, VendorStats } from "@/lib/types"

/**
 * Vendor overview — the five headline numbers from `GET /stats/overview`
 * plus the most recent booking requests, so a vendor can see what needs a
 * reply without opening the requests page.
 */
export default async function VendorOverviewPage() {
  await requireRole("vendor")

  let stats: VendorStats | null = null
  let recent: Booking[] = []
  let statsFailed = false
  let bookingsFailed = false

  const [statsResult, bookingsResult] = await Promise.allSettled([
    authedQuery<VendorStats>("/stats/overview"),
    authedQuery<{ bookings: Booking[] }>("/bookings/vendor"),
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
        description="Your listings, booking requests and plan at a glance."
        actions={
          <Link href="/vendor/services/new" className={buttonVariants()}>
            <PlusCircle aria-hidden />
            Add Service
          </Link>
        }
      />

      {/* -------------------------------------------------------- stats */}
      {statsFailed ? (
        <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
          We couldn&apos;t load your statistics right now.{" "}
          <Link href="/vendor" className="font-medium text-primary underline-offset-4 hover:underline">
            Try again
          </Link>
        </div>
      ) : !stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            label="Total Services"
            value={stats.totalServices}
            icon={ListChecks}
            hint="All listings you've created"
          />
          <StatCard
            label="Active Services"
            value={stats.activeServices}
            icon={CalendarCheck}
            tone="sage"
            hint="Approved and visible to couples"
          />
          <StatCard
            label="Pending Requests"
            value={stats.pendingRequests}
            icon={Inbox}
            tone="gold"
            hint="Waiting on your reply"
          />
          <StatCard
            label="Accepted Bookings"
            value={stats.acceptedBookings}
            icon={CalendarClock}
            tone="lavender"
            hint="Confirmed with couples"
          />
          <StatCard
            label="Current Plan"
            value={stats.plan === "premium" ? "Premium" : "Free"}
            icon={CreditCard}
            tone={stats.plan === "premium" ? "gold" : "default"}
            hint={
              stats.plan === "premium"
                ? "Unlimited active listings"
                : `Up to ${FREE_PLAN_SERVICE_LIMIT} active listings`
            }
          />
        </div>
      )}

      {/* --------------------------------------------------- plan nudge */}
      {stats?.plan !== "premium" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-lavender-soft/70 p-5">
          <div className="flex items-start gap-3">
            <Star className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-heading font-semibold">Unlock unlimited listings</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Free plan keeps you to {FREE_PLAN_SERVICE_LIMIT} active services.
                Premium removes the cap and adds the premium vendor badge.
              </p>
            </div>
          </div>
          <Link href="/vendor/subscription" className={buttonVariants({ variant: "outline" })}>
            View plans
            <ArrowRight aria-hidden />
          </Link>
        </div>
      )}

      {/* ------------------------------------------------ recent requests */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold">Recent booking requests</h2>
          <Link
            href="/vendor/bookings"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all requests
          </Link>
        </div>

        <div className="mt-4">
          {bookingsFailed ? (
            <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
              Booking requests couldn&apos;t be loaded.
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No booking requests yet"
              description="When a couple requests one of your listings it will show up here."
              action={
                <Link href="/vendor/services" className={buttonVariants({ variant: "outline" })}>
                  Manage your services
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
                      {booking.customer?.name ?? "A couple"} requested{" "}
                      <span className="text-primary">
                        {booking.service?.serviceName ?? "a service"}
                      </span>
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {formatEventDate(booking.eventDate)} · {booking.eventLocation} · sent{" "}
                      {formatDate(booking.createdAt)}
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
