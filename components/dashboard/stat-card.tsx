import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  /** Small caption under the value. */
  hint?: string
  tone?: "default" | "sage" | "lavender" | "gold" | "maroon"
}

const TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-primary/10 text-primary",
  sage: "bg-sage-soft text-sage",
  lavender: "bg-lavender-soft text-lavender",
  gold: "bg-gold/15 text-gold",
  maroon: "bg-primary/10 text-primary",
}

/** Single statistic tile used across all three dashboards. */
export function StatCard({ label, value, icon: Icon, hint, tone = "default" }: StatCardProps) {
  return (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", TONES[tone])}>
          <Icon className="size-4.5" aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-heading text-3xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
