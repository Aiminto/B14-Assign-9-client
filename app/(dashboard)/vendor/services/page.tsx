"use client"

import Link from "next/link"
import { useState } from "react"
import { Eye, Inbox, ListChecks, Pencil, PlusCircle, Power, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/empty-state"
import { AppImage } from "@/components/image-with-fallback"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RowsSkeleton } from "@/components/skeletons"
import { useApi } from "@/hooks/use-api"
import { api, errorMessage } from "@/lib/api"
import { formatPrice, SERVICE_STATUSES } from "@/lib/constants"
import type { Service } from "@/lib/types"

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "", label: "All statuses" },
  ...SERVICE_STATUSES.map((status) => ({ value: status, label: status })),
]

/**
 * "My Services" — every listing owned by the signed-in vendor, whatever its
 * approval state, so pending and rejected ones stay visible and editable.
 */
export default function VendorServicesPage() {
  const [status, setStatus] = useState("")
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Service | null>(null)

  const path = status ? `/services/mine?status=${status}` : "/services/mine"
  const { data, isLoading, error, refetch } = useApi<{ services: Service[] }>(path)

  const services = data?.services ?? []

  async function toggleAvailability(service: Service) {
    setPendingId(service.id)
    try {
      await api.patch<{ service: Service }>(`/services/${service.id}/availability`, {
        isActive: !service.isActive,
      })
      toast.success(
        service.isActive
          ? `"${service.serviceName}" is now hidden from couples.`
          : `"${service.serviceName}" is visible again.`
      )
      refetch()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not update availability."))
    } finally {
      setPendingId(null)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    await api.delete(`/services/${toDelete.id}`)
    toast.success(`"${toDelete.serviceName}" was deleted.`)
    setToDelete(null)
    refetch()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Services"
        description="Every listing you've created — edit details, pause availability or remove one."
        actions={
          <Link href="/vendor/services/new" className={buttonVariants()}>
            <PlusCircle aria-hidden />
            Add Service
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-48">
          <Select value={status} onValueChange={(value) => setStatus(value ?? "")}>
            <SelectTrigger aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.value === ""
                    ? item.label
                    : item.label.charAt(0).toUpperCase() + item.label.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {!isLoading && !error && (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {services.length} service{services.length === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {isLoading ? (
        <RowsSkeleton rows={4} />
      ) : error ? (
        <EmptyState
          icon={Inbox}
          title="We couldn't load your services"
          description={error}
          action={
            <Button variant="outline" onClick={refetch}>
              Try again
            </Button>
          }
        />
      ) : services.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={status ? "No services with that status" : "You haven't listed anything yet"}
          description={
            status
              ? "Switch the filter to see your other listings."
              : "Create your first listing — couples can book it once an admin approves it."
          }
          action={
            status ? (
              <Button variant="outline" onClick={() => setStatus("")}>
                Show all statuses
              </Button>
            ) : (
              <Link href="/vendor/services/new" className={buttonVariants()}>
                <PlusCircle aria-hidden />
                Add your first service
              </Link>
            )
          }
        />
      ) : (
        <ul className="space-y-4">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10 sm:h-20 sm:w-28">
                <AppImage
                  fill
                  src={service.images?.[0]}
                  alt={service.serviceName}
                  sizes="(max-width: 640px) 100vw, 112px"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-heading font-semibold">
                    {service.serviceName}
                  </h2>
                  <StatusBadge status={service.status} />
                  {!service.isActive && <StatusBadge status="inactive" />}
                </div>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {service.category} · {service.location}
                </p>
                <p className="mt-1 text-sm font-medium text-primary">
                  {formatPrice(service.price)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/services/${service.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <Eye aria-hidden />
                  View
                </Link>
                <Link
                  href={`/vendor/services/${service.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <Pencil aria-hidden />
                  Edit
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pendingId === service.id}
                  onClick={() => toggleAvailability(service)}
                  title={service.isActive ? "Hide from couples" : "Make visible"}
                >
                  <Power aria-hidden />
                  {service.isActive ? "Hide" : "Show"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => setToDelete(service)}
                >
                  <Trash2 aria-hidden />
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null)
        }}
        title="Delete this service?"
        description={
          toDelete
            ? `"${toDelete.serviceName}" will be removed permanently. Any booking requests already sent stay in your history.`
            : ""
        }
        confirmLabel="Delete service"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
