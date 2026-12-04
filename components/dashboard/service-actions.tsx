"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  MoreHorizontal,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { api, errorMessage } from "@/lib/api"
import type { ServiceStatus } from "@/lib/constants"
import type { Service } from "@/lib/types"

interface ServiceActionsProps {
  service: Service
}

/**
 * Moderation controls for one listing.
 *
 * Status changes go to `PATCH /services/:id/status` (admin-only) and
 * availability to `PATCH /services/:id/availability`; every action ends with
 * `router.refresh()` so the server-rendered queue reflects the new state.
 */
export function ServiceActions({ service }: ServiceActionsProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState(false)

  async function run(key: string, action: () => Promise<unknown>, message: string) {
    if (isPending) return
    setIsPending(key)
    try {
      await action()
      toast.success(message)
      router.refresh()
    } catch (cause) {
      toast.error(errorMessage(cause, "That action failed."))
    } finally {
      setIsPending(null)
    }
  }

  const setStatus = (status: ServiceStatus) =>
    run(
      `status-${status}`,
      () => api.patch<{ service: Service }>(`/services/${service.id}/status`, { status }),
      status === "approved"
        ? `"${service.serviceName}" is now live.`
        : status === "rejected"
          ? `"${service.serviceName}" was rejected.`
          : `"${service.serviceName}" moved back to pending.`
    )

  const toggleAvailability = () =>
    run(
      "availability",
      () =>
        api.patch<{ service: Service }>(`/services/${service.id}/availability`, {
          isActive: !service.isActive,
        }),
      service.isActive
        ? `"${service.serviceName}" is hidden from couples.`
        : `"${service.serviceName}" is visible again.`
    )

  const remove = () =>
    run(
      "delete",
      () => api.delete(`/services/${service.id}`),
      `"${service.serviceName}" was deleted.`
    )

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="sm" disabled={isPending !== null} />
          }
        >
          {isPending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <MoreHorizontal aria-hidden />
          )}
          Actions
          <ChevronDown aria-hidden />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex items-center justify-between gap-2">
              <span className="truncate">{service.serviceName}</span>
              <StatusBadge status={service.status} />
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />

          {service.status !== "approved" && (
            <DropdownMenuItem
              disabled={isPending !== null}
              onSelect={(event) => {
                event.preventDefault()
                void setStatus("approved")
              }}
            >
              <CheckCircle2 aria-hidden />
              Approve listing
            </DropdownMenuItem>
          )}

          {service.status !== "rejected" && (
            <DropdownMenuItem
              disabled={isPending !== null}
              onSelect={(event) => {
                event.preventDefault()
                void setStatus("rejected")
              }}
            >
              <XCircle aria-hidden />
              Reject listing
            </DropdownMenuItem>
          )}

          {service.status !== "pending" && (
            <DropdownMenuItem
              disabled={isPending !== null}
              onSelect={(event) => {
                event.preventDefault()
                void setStatus("pending")
              }}
            >
              <RotateCcw aria-hidden />
              Return to pending
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            disabled={isPending !== null}
            onSelect={(event) => {
              event.preventDefault()
              void toggleAvailability()
            }}
          >
            {service.isActive ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
            {service.isActive ? "Hide from browse" : "Show on browse"}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            disabled={isPending !== null}
            className="text-destructive focus:text-destructive"
            onSelect={(event) => {
              event.preventDefault()
              setToDelete(true)
            }}
          >
            <Trash2 aria-hidden />
            Delete listing
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={toDelete}
        onOpenChange={setToDelete}
        title="Delete this listing?"
        description={`"${service.serviceName}" will be removed from the marketplace permanently. This cannot be undone.`}
        confirmLabel="Delete listing"
        onConfirm={remove}
      />
    </>
  )
}
