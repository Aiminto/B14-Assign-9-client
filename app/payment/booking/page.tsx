import Link from "next/link"
import type { Metadata } from "next"
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Receipt,
  Tag,
  User,
} from "lucide-react"

import { AppImage } from "@/components/image-with-fallback"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  categoryMeta,
  formatEventDate,
} from "@/lib/constants"
import { DUMMY_BOOKING, findDummyService, platformFee } from "../dummy-data"

const checkoutPriceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatCheckoutPrice(value: number): string {
  return checkoutPriceFormatter.format(value)
}

export const metadata: Metadata = {
  title: "Booking summary",
  description: "Review your booking and continue to secure payment.",
}

interface BookingPageProps {
  searchParams: Promise<{ id?: string }>
}

/**
 * Payment step two — the booking summary.
 *
 * Everything here is dummy data (`../dummy-data`): the selected listing, the
 * event details and the customer. The Checkout and Pay button POSTs to the
 * existing `/api/checkout_sessions` route, which will be swapped for the real
 * Stripe Checkout integration later.
 */
export default async function PaymentBookingPage({
  searchParams,
}: BookingPageProps) {
  const { id } = await searchParams
  const service = findDummyService(id)
  const meta = categoryMeta(service.category)
  const vendor = service.vendor

  const servicePrice = Math.round(service.price * 100) / 100
  const fee = platformFee(servicePrice)
  const total = servicePrice + fee

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/payment" className="hover:text-primary">
          Checkout
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Booking summary</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ------------------------------------------------ booking details */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {meta?.label ?? service.category}
              </Badge>
              <Badge variant="outline">Booking summary</Badge>
            </div>

            <div className="mt-4 flex flex-wrap items-start gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10 sm:size-24">
                <AppImage
                  fill
                  src={service.images?.[0]}
                  alt={service.serviceName}
                  sizes="96px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="font-heading text-xl leading-snug font-semibold sm:text-2xl">
                  {service.serviceName}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  {service.location}
                </p>
                {vendor && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                      {(vendor.name || "?").charAt(0).toUpperCase()}
                    </span>
                    {vendor.businessName || vendor.name}
                  </p>
                )}
              </div>
              <p className="font-heading text-2xl font-semibold text-primary">
                {formatCheckoutPrice(servicePrice)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <h2 className="font-heading text-lg font-semibold">
              Event details
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sample booking information — this will come from your booking
              request once the API is connected.
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <dt className="text-xs text-muted-foreground">Event date</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatEventDate(DUMMY_BOOKING.eventDate)}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Event location
                  </dt>
                  <dd className="mt-0.5 truncate font-medium">
                    {DUMMY_BOOKING.eventLocation}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <dt className="text-xs text-muted-foreground">Booked by</dt>
                  <dd className="mt-0.5 font-medium">
                    {DUMMY_BOOKING.customerName}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 truncate font-medium">
                    {DUMMY_BOOKING.customerEmail}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Receipt className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Booking reference
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium">
                    {DUMMY_BOOKING.reference}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Tag className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-0.5 font-medium">Pending payment</dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 rounded-xl bg-muted/50 p-3 text-sm">
              <p className="flex items-center gap-1.5 font-medium">
                <MessageSquare className="size-3.5 text-primary" aria-hidden />
                Your message
              </p>
              <p className="mt-1.5 text-muted-foreground">
                {DUMMY_BOOKING.message}
              </p>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------- order summary */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 lg:sticky lg:top-24">
            <h2 className="font-heading text-lg font-semibold">
              Order summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">
                  {service.serviceName}
                </dt>
                <dd className="font-medium">{formatCheckoutPrice(servicePrice)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Platform fee (5%)</dt>
                <dd className="font-medium">{formatCheckoutPrice(fee)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-heading font-semibold">Total</dt>
                <dd className="font-heading text-xl font-semibold text-primary">
                  {formatCheckoutPrice(total)}
                </dd>
              </div>
            </dl>

            <form action="/api/checkout_sessions" method="POST" className="mt-5">
              {/* Read by the checkout route once real Stripe line items land. */}
              <input type="hidden" name="serviceId" value={service.id} />
              <input type="hidden" name="amount" value={total} />
              <button
                type="submit"
                className={`${buttonVariants({ size: "lg" })} w-full`}
              >
                <CreditCard aria-hidden />
                Checkout and Pay
              </button>
            </form>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5 shrink-0" aria-hidden />
              Secure payment powered by Stripe
            </p>

            <Link
              href="/payment"
              className={`${buttonVariants({ variant: "outline" })} mt-4 w-full`}
            >
              <ArrowLeft aria-hidden />
              Back to listings
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
