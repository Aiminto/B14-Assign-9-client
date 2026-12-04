import Link from "next/link"
import {
  ArrowRight,
  CreditCard,
  Inbox,
  ListChecks,
  ShieldCheck,
  Users,
  UserSquare2,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { authedQuery } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { AdminStats } from "@/lib/types"

/**
 * Admin overview — marketplace totals from `GET /stats/overview`, plus
 * shortcuts into the moderation queues that need attention.
 */
export default async function AdminOverviewPage() {
  await requireRole("admin")

  let stats: AdminStats | null = null
  let failed = false

  try {
    stats = await authedQuery<AdminStats>("/stats/overview")
  } catch {
    failed = true
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Overview"
        description="Users, listings and payments across the whole marketplace."
      />

      {/* -------------------------------------------------------- stats */}
      {failed ? (
        <div className="rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center text-sm text-muted-foreground">
          We couldn&apos;t load marketplace statistics.{" "}
          <Link
            href="/admin"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Try again
          </Link>
        </div>
      ) : !stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-8 w-16 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Registered Users"
            value={stats.totalUsers}
            icon={Users}
            hint="Every account on WedPlan"
          />
          <StatCard
            label="Vendors"
            value={stats.totalVendors}
            icon={UserSquare2}
            tone="sage"
            hint="Selling services"
          />
          <StatCard
            label="Customers"
            value={stats.totalCustomers}
            icon={Users}
            tone="lavender"
            hint="Booking services"
          />
          <StatCard
            label="Services"
            value={stats.totalServices}
            icon={ListChecks}
            hint="Listings in any status"
          />
          <StatCard
            label="Pending Services"
            value={stats.pendingServices}
            icon={Inbox}
            tone="gold"
            hint="Awaiting your review"
          />
          <StatCard
            label="Transactions"
            value={stats.totalTransactions}
            icon={CreditCard}
            tone="maroon"
            hint="Stripe payments recorded"
          />
        </div>
      )}

      {/* -------------------------------------------------------- queues */}
      <section>
        <h2 className="font-heading text-lg font-semibold">Needs your attention</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <QueueCard
            href="/admin/services?status=pending"
            icon={ShieldCheck}
            title="Review pending services"
            body="Approve or reject listings before they appear on Browse Services."
            cta="Open moderation queue"
          />
          <QueueCard
            href="/admin/users"
            icon={Users}
            title="Manage users"
            body="Search accounts, filter by role and block or unblock anyone."
            cta="Open user management"
          />
        </div>
      </section>
    </div>
  )
}

function QueueCard({
  href,
  icon: Icon,
  title,
  body,
  cta,
}: {
  href: string
  icon: typeof ShieldCheck
  title: string
  body: string
  cta: string
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
    >
      <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className="mt-4 font-heading text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        {cta}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  )
}
