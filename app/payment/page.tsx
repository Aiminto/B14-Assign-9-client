import Link from "next/link"
import type { Metadata } from "next"
import { CreditCard, ShieldCheck } from "lucide-react"

import { FadeIn, Stagger, StaggerItem } from "@/components/motion"
import { ServiceCard } from "@/components/service-card"
import { buttonVariants } from "@/components/ui/button"
import { DUMMY_SERVICES } from "./dummy-data"

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review the listings you want to pay for and continue to the booking summary.",
}

/**
 * Payment page — step one of the checkout flow.
 *
 * Renders sample listings (`./dummy-data`) so the flow can be walked through
 * before the Stripe Checkout page exists. Each card's "View Details" opens
 * `/payment/booking`, which shows the booking summary and the Checkout and
 * Pay button that will hand off to Stripe.
 */
export default function PaymentPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <FadeIn className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Checkout
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
          Choose a service to pay for
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Pick a listing to review its booking summary, then continue to secure
          payment.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-lavender-soft/70 p-4 text-sm">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <p className="text-muted-foreground">
            Payments are processed by Stripe. You&apos;ll confirm the amount on
            Stripe&apos;s checkout page before anything is charged.
          </p>
        </div>
      </FadeIn>

      <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {DUMMY_SERVICES.map((service) => (
          <StaggerItem key={service.id}>
            <ServiceCard
              service={service}
              href={`/payment/booking?id=${encodeURIComponent(service.id)}`}
            />
          </StaggerItem>
        ))}
      </Stagger>

      <FadeIn className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <CreditCard className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-heading font-semibold">Ready to book?</p>
            <p className="text-sm text-muted-foreground">
              Open a listing to see the booking summary and pay.
            </p>
          </div>
        </div>
        <Link
          href={`/payment/booking?id=${encodeURIComponent(DUMMY_SERVICES[0].id)}`}
          className={buttonVariants()}
        >
          Review first booking
        </Link>
      </FadeIn>
    </div>
  )
}
