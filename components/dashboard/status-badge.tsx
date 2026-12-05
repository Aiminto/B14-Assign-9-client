import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Kind =
  | "pending"
  | "approved"
  | "rejected"
  | "accepted"
  | "cancelled"
  | "paid"
  | "failed"
  | "active"
  | "inactive"
  | "blocked"
  | "free"
  | "premium"

const STYLES: Record<Kind, string> = {
  pending: "bg-gold/15 text-gold border-transparent",
  approved: "bg-sage-soft text-sage border-transparent",
  accepted: "bg-sage-soft text-sage border-transparent",
  active: "bg-sage-soft text-sage border-transparent",
  paid: "bg-sage-soft text-sage border-transparent",
  premium: "bg-gold/15 text-gold border-transparent",
  free: "bg-muted text-muted-foreground border-transparent",
  inactive: "bg-muted text-muted-foreground border-transparent",
  rejected: "bg-destructive/10 text-destructive border-transparent",
  failed: "bg-destructive/10 text-destructive border-transparent",
  blocked: "bg-destructive/10 text-destructive border-transparent",
  cancelled: "bg-lavender-soft text-lavender border-transparent",
}

const LABELS: Record<Kind, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  accepted: "Accepted",
  cancelled: "Cancelled",
  paid: "Paid",
  failed: "Failed",
  active: "Active",
  inactive: "Inactive",
  blocked: "Blocked",
  free: "Free",
  premium: "Premium",
}

/**
 * Normalizes any status-ish string into a styled badge.
 *
 * Tolerates a missing value: status fields come from the API and an unknown
 * or absent one must degrade to a neutral badge, never crash the page.
 */
export function StatusBadge({
  status,
  className,
}: {
  status?: string | null
  className?: string
}) {
  const raw = typeof status === "string" && status ? status : ""
  const key = raw.toLowerCase() as Kind
  const known = key in STYLES

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        known ? STYLES[key] : "bg-muted text-muted-foreground border-transparent",
        className
      )}
    >
      {known ? LABELS[key] : raw || "Unknown"}
    </Badge>
  )
}
