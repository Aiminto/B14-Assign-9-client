import Link from "next/link"
import { ArrowRight, XCircle } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

/**
 * Stripe Checkout return page for a cancelled or abandoned checkout.
 *
 * Nothing was charged and no plan changed, so this is a simple dead end with
 * a way back into the subscription screen.
 */
export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-lavender-soft text-lavender">
          <XCircle className="size-7" aria-hidden />
        </span>

        <h1 className="mt-5 font-heading text-2xl font-semibold sm:text-3xl">
          Checkout cancelled
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          No payment was taken and your plan is unchanged. You can pick up where
          you left off whenever you&apos;re ready.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/vendor/subscription" className={buttonVariants()}>
            Back to plans
            <ArrowRight aria-hidden />
          </Link>
          <Link href="/vendor" className={buttonVariants({ variant: "outline" })}>
            Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
