"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Ban, CheckCircle2, Eye, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { api, errorMessage } from "@/lib/api"
import { ROLE_LABELS, formatDate } from "@/lib/constants"
import type { User } from "@/lib/types"

interface UserActionsProps {
  user: User
  /** The signed-in admin — the API refuses to block or unblock yourself. */
  currentUserId: string
}

/**
 * Per-row controls on Manage Users: inspect the account, then block or
 * unblock it. Self-service and admin-on-admin changes are disabled here and
 * independently rejected by the API with a 403.
 */
export function UserActions({ user, currentUserId }: UserActionsProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)

  const isSelf = user.id === currentUserId
  const isAdmin = user.role === "admin"
  const canManage = !isSelf && !isAdmin

  async function toggleBlock() {
    if (isPending) return
    setIsPending(true)
    try {
      const endpoint = user.isBlocked ? "unblock" : "block"
      await api.patch<{ user: User }>(`/users/${user.id}/${endpoint}`)
      toast.success(
        user.isBlocked
          ? `${user.name} can sign in again.`
          : `${user.name} has been blocked and can no longer sign in.`
      )
      setConfirmOpen(false)
      router.refresh()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not update that account."))
    } finally {
      setIsPending(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => setDetailsOpen(true)}>
          <Eye aria-hidden />
          Details
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!canManage || isPending}
          title={
            !canManage
              ? isSelf
                ? "You can't block your own account"
                : "Administrator accounts are managed by the system"
              : undefined
          }
          className={user.isBlocked ? "" : "text-destructive hover:bg-destructive/10"}
          onClick={() => setConfirmOpen(true)}
        >
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          {user.isBlocked ? (
            <>
              <CheckCircle2 aria-hidden />
              Unblock
            </>
          ) : (
            <>
              <Ban aria-hidden />
              Block
            </>
          )}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={user.isBlocked ? "Unblock this account?" : "Block this account?"}
        description={
          user.isBlocked
            ? `${user.name} will be able to sign in and use WedPlan again.`
            : `${user.name} will be signed out and unable to access any protected feature until unblocked.`
        }
        confirmLabel={user.isBlocked ? "Unblock" : "Block"}
        onConfirm={toggleBlock}
      />

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{user.name}</DialogTitle>
            <DialogDescription>Account details and current state.</DialogDescription>
          </DialogHeader>

          <dl className="mt-2 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <Detail label="Email" value={user.email} />
            <Detail label="Role" value={ROLE_LABELS[user.role]} />
            <Detail label="Status" value={user.isBlocked ? "Blocked" : "Active"} />
            <Detail
              label="Subscription"
              value={user.subscriptionPlan === "premium" ? "Premium" : "Free"}
            />
            <Detail label="Business name" value={user.businessName || "—"} />
            <Detail label="Joined" value={formatDate(user.createdAt)} />
            <Detail label="User ID" value={user.id} mono />
          </dl>

          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={user.isBlocked ? "blocked" : "active"} />
            <StatusBadge status={user.subscriptionPlan} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={mono ? "truncate font-mono text-xs break-all" : "mt-0.5 font-medium"}>
        {value}
      </dd>
    </div>
  )
}
