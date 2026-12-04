"use client"

import { useState } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { api, errorMessage } from "@/lib/api"

interface UpgradeButtonProps {
  /** Already on an active premium plan — nothing to buy. */
  disabled?: boolean
}

/**
 * Starts Stripe Checkout for the premium plan.
 *
 * The Express API answers 503 when no `STRIPE_SECRET_KEY` is configured, so
 * that case surfaces as a plain toast rather than a dead button.
 */
export function UpgradeButton({ disabled = false }: UpgradeButtonProps) {
  const [isPending, setIsPending] = useState(false)

  async function handleUpgrade() {
    if (isPending || disabled) return
    setIsPending(true)
    try {
      const { url } = await api.post<{ url: string }>("/payments/checkout")
      window.location.assign(url)
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not start checkout."))
      setIsPending(false)
    }
  }

  return (
    <Button size="lg" disabled={disabled || isPending} onClick={handleUpgrade}>
      {isPending ? (
        <Loader2 className="animate-spin" aria-hidden />
      ) : (
        <Sparkles aria-hidden />
      )}
      {isPending ? "Redirecting to checkout…" : "Upgrade to Premium"}
    </Button>
  )
}
