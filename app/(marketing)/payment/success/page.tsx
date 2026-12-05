import Link from "next/link"
import { CheckCircle2, ArrowRight } from "lucide-react"

import { PaymentActivation } from "@/components/payment-activation"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { buttonVariants } from "@/components/ui/button"
import { formatDate } from "@/lib/constants"
import { authedQuery } from "@/lib/server-api"
import { getSessionUser } from "@/lib/session"
import type { Subscription } from "@/lib/types"

/**
 * Stripe Checkout return page.
 *
 * Landing here proves nothing on its own, so this page never activates
 * anything — it reads the subscription the *server* currently knows about and
 * tells the vendor that the webhook performs the actual upgrade. That keeps
 * the "do not trust the frontend redirect" rule intact.
 *
 * `PaymentActivation` only *watches* the API and asks Next to re-render once
 * the webhook has landed, so the plan shown here is always server-derived.
 */
export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const user = await getSessionUser()
  const { session_id: sessionId } = await searchParams

  let subscription: Subscription | null = null
  try {
    subscription = await authedQuery<Subscription>("/payments/subscription")
  } catch {
    /* the page still renders without it */
  }

  const isPremium = subscription?.isPremium ?? false

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/10">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-sage-soft text-sage">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>

        <h1 className="mt-5 font-heading text-2xl font-semibold sm:text-3xl">
          Payment received
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
          Thanks{user ? `, ${user.name.split(" ")[0]}` : ""} — Stripe has your
          checkout. Your premium plan is activated automatically once the payment
          is confirmed by webhook, usually within a few seconds.
        </p>

        <dl className="mx-auto mt-7 grid max-w-md grid-cols-1 gap-4 text-left sm:grid-cols-2">
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs text-muted-foreground">Current plan</dt>
            <dd className="mt-1 flex items-center justify-between gap-2 font-heading font-semibold">
              {subscription ? (isPremium ? "Premium" : "Free") : "Loading…"}
              {subscription && <StatusBadge status={isPremium ? "premium" : "free"} />}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <dt className="text-xs text-muted-foreground">Active until</dt>
            <dd className="mt-1 font-heading font-semibold">
              {isPremium ? formatDate(subscription?.expiresAt) : "—"}
            </dd>
          </div>
        </dl>

        {sessionId && (
          <p className="mt-5 truncate font-mono text-xs text-muted-foreground" title={sessionId}>
            Reference: {sessionId}
          </p>
        )}

        <PaymentActivation initialIsPremium={isPremium} />

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/vendor/subscription" className={buttonVariants()}>
            View subscription
            <ArrowRight aria-hidden />
          </Link>
          <Link href="/vendor/services" className={buttonVariants({ variant: "outline" })}>
            Manage services
          </Link>
        </div>
      </div>
    </div>
  )
}
