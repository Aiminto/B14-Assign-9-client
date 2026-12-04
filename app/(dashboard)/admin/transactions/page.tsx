import Link from "next/link"
import { Receipt, Search } from "lucide-react"

import { Pagination } from "@/components/dashboard/pagination"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TRANSACTION_STATUSES, formatCents, formatDate } from "@/lib/constants"
import { authedSearchParams } from "@/lib/server-api"
import { requireRole } from "@/lib/session"
import type { Transaction, TransactionListPayload } from "@/lib/types"

interface AdminTransactionsPageProps {
  searchParams: Promise<{
    search?: string
    status?: string
    page?: string
  }>
}

/**
 * Transactions — strictly read-only.
 *
 * Payment records are written by Stripe webhooks; this screen only lists
 * them, so there are deliberately no edit controls anywhere on the page.
 */
export default async function AdminTransactionsPage({
  searchParams,
}: AdminTransactionsPageProps) {
  await requireRole("admin")
  const params = await searchParams

  const search = params.search?.trim() ?? ""
  const status = TRANSACTION_STATUSES.includes(params.status as never) ? params.status : ""
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1)

  const query: Record<string, string | number> = { page, limit: 20 }
  if (search) query.search = search
  if (status) query.status = status

  let transactions: Transaction[] = []
  let totalPages = 0
  let total = 0
  let failed = false

  try {
    const data = await authedSearchParams<TransactionListPayload>(
      "/payments/transactions",
      query
    )
    transactions = data.transactions ?? []
    totalPages = data.pages ?? 0
    total = data.total ?? 0
  } catch {
    failed = true
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every premium checkout recorded by Stripe. These records are written by webhooks and can't be edited here."
      />

      {/* ------------------------------------------------------- filters */}
      <form
        method="GET"
        action="/admin/transactions"
        className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5 xl:col-span-2">
            <Label htmlFor="tx-search">Search by vendor</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="tx-search"
                name="search"
                defaultValue={search}
                placeholder="Vendor name or email"
                className="pl-8"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-status">Payment status</Label>
            <select
              id="tx-status"
              name="status"
              defaultValue={status}
              className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
            >
              <option value="">All statuses</option>
              {TRANSACTION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button type="submit">Apply filters</Button>
            <Link
              href="/admin/transactions"
              className="inline-flex h-8 items-center rounded-lg px-2.5 text-[0.8rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset
            </Link>
          </div>
        </div>
      </form>

      {/* --------------------------------------------------------- list */}
      {failed ? (
        <EmptyState
          icon={Receipt}
          title="We couldn't load transactions"
          description="The payments API didn't respond. Please try again in a moment."
          action={
            <Link
              href="/admin/transactions"
              className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Retry
            </Link>
          }
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions yet"
          description="Premium checkout attempts will appear here as soon as a vendor starts one."
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {total} transaction{total === 1 ? "" : "s"} found
          </p>

          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Vendor</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Plan</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Amount</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">Session</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-border last:border-0 hover:bg-muted/40"
                    >
                      <td className="px-4 py-3">
                        <p className="truncate font-medium">
                          {transaction.vendor?.name || "Unknown vendor"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {transaction.vendor?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize">{transaction.plan}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatCents(transaction.amount)}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">
                          {transaction.currency.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={transaction.status} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(transaction.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="block max-w-40 truncate font-mono text-xs text-muted-foreground"
                          title={transaction.stripeSessionId}
                        >
                          {transaction.stripeSessionId || "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination page={page} pages={totalPages} />
        </>
      )}
    </div>
  )
}
