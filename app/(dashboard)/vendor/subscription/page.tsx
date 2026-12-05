import { BadgeCheck, Check, CreditCard, Sparkles, X } from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { CancelSubscriptionButton } from "@/components/dashboard/cancel-subscription-button"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { UpgradeButton } from "@/components/dashboard/upgrade-button"
import { EmptyState } from "@/components/empty-state"
import {
  FREE_PLAN_SERVICE_LIMIT,
  formatCents,
  formatDate,
  formatPrice,
} from "@/lib/constants"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Subscription, Transaction } from "@/lib/types"

const FREE_FEATURES = [
  `Up to ${FREE_PLAN_SERVICE_LIMIT} active services`,
  "Basic vendor dashboard",
  "Booking request management",
  "Standard listing placement",
]

const PREMIUM_FEATURES = [
  "Unlimited active services",
  "Premium vendor badge on listings",
  "Everything in the free plan",
  "Priority placement in search",
]

/**
 * Vendor subscription page: current plan state, the free/premium comparison
 * and the vendor's own transaction history. Upgrades go through Stripe
 * Checkout; the plan itself only changes when the webhook confirms payment.
 */
export default async function VendorSubscriptionPage() {
  await requireRole("vendor")

  let subscription: Subscription | null = null
  let transactions: Transaction[] = []
  let subscriptionFailed = false

  const [subResult, txResult] = await Promise.allSettled([
    authedQuery<Subscription>("/payments/subscription"),
    authedQuery<{ transactions: Transaction[] }>("/payments/transactions/vendor"),
  ])

  if (subResult.status === "fulfilled") {
    subscription = subResult.value
  } else {
    subscriptionFailed = true
  }

  if (txResult.status === "fulfilled") {
    transactions = txResult.value.transactions ?? []
  }

  const isPremium = subscription?.isPremium ?? false

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription"
        description="Compare the plans and upgrade when you're ready to list without limits."
      />

      {/* --------------------------------------------------- current plan */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <CreditCard className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">Current plan</p>
            <p className="mt-0.5 flex items-center gap-2 font-heading text-2xl font-semibold">
              {subscriptionFailed ? "Unknown" : isPremium ? "Premium" : "Free"}
              {isPremium && <BadgeCheck className="size-5 text-gold" aria-label="Premium" />}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {isPremium
                ? `Renews ${formatDate(subscription?.expiresAt)}`
                : `Free plan allows up to ${FREE_PLAN_SERVICE_LIMIT} active services.`}
            </p>
          </div>
        </div>
        {isPremium ? <CancelSubscriptionButton /> : <UpgradeButton />}
      </div>

      {/* --------------------------------------------------------- plans */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PlanCard
          title="Free"
          price="$0"
          caption="For vendors getting started"
          features={FREE_FEATURES}
          excluded={["Premium vendor badge", "Unlimited active services"]}
          highlighted={false}
        />
        <PlanCard
          title="Premium"
          price={formatPrice(49)}
          caption="30 days of unlimited listing"
          features={PREMIUM_FEATURES}
          excluded={[]}
          highlighted
        />
      </div>

      {!isPremium && !subscriptionFailed && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-lavender-soft/70 p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-heading font-semibold">Ready to grow?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Checkout is handled by Stripe in test mode. Your plan activates
                only once Stripe confirms the payment.
              </p>
            </div>
          </div>
          <UpgradeButton />
        </div>
      )}

      {/* ------------------------------------------------- transactions */}
      <section>
        <h2 className="font-heading text-lg font-semibold">Payment history</h2>
        <div className="mt-4">
          {transactions.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No payments yet"
              description="Your premium checkout attempts and receipts will be listed here."
            />
          ) : (
            <ul className="space-y-3">
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
                >
                  <div>
                    <p className="text-sm font-medium">
                      WedPlan Premium — {formatCents(transaction.amount)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate(transaction.createdAt)} ·{" "}
                      {transaction.currency.toUpperCase()}
                    </p>
                  </div>
                  <StatusBadge status={transaction.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

/* --------------------------------------------------------------- plan card */

function PlanCard({
  title,
  price,
  caption,
  features,
  excluded,
  highlighted,
}: {
  title: string
  price: string
  caption: string
  features: string[]
  excluded: string[]
  highlighted: boolean
}) {
  return (
    <div
      className={
        highlighted
          ? "relative rounded-2xl bg-card p-6 ring-2 ring-primary"
          : "rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
      }
    >
      {highlighted && (
        <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          Best value
        </span>
      )}
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{caption}</p>
      <p className="mt-4 font-heading text-4xl font-semibold text-primary">
        {price}
        {title === "Premium" && (
          <span className="text-base font-normal text-muted-foreground"> / 30 days</span>
        )}
      </p>

      <ul className="mt-5 space-y-2.5">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
            <span>{feature}</span>
          </li>
        ))}
        {excluded.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
            <X className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
