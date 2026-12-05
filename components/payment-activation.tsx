"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Clock, Loader2, RefreshCw, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { api, isApiError } from "@/lib/api"
import type { Subscription } from "@/lib/types"

const INTERVAL_MS = 2500
/** ~60s of listening before giving up and offering a manual re-check. */
const MAX_ATTEMPTS = 24

type Phase = "waiting" | "activated" | "timeout"

const NOTE =
  "mx-auto mt-6 flex max-w-lg items-start justify-center gap-2 rounded-xl p-4 text-left text-sm"

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Watches for Stripe's webhook to land after Checkout returns.
 *
 * The success redirect proves nothing on its own, so this component never
 * activates anything: it only *observes* what the API already knows, and once
 * the webhook has been processed it asks Next to re-render the server
 * component — which is what actually displays the new plan.
 *
 * `activated` is derived rather than stored, so the server component's own
 * answer (the prop) wins without an extra render pass.
 */
export function PaymentActivation({ initialIsPremium }: { initialIsPremium: boolean }) {
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>("waiting")

  const activated = initialIsPremium || phase === "activated"

  useEffect(() => {
    if (initialIsPremium || phase !== "waiting") return

    let cancelled = false
    let attempts = 0

    ;(async () => {
      while (!cancelled && attempts < MAX_ATTEMPTS) {
        attempts += 1
        try {
          const subscription = await api.get<Subscription>("/payments/subscription")
          if (cancelled) return
          if (subscription.isPremium) {
            setPhase("activated")
            router.refresh()
            return
          }
        } catch (error) {
          if (cancelled) return
          // No session to verify with — polling cannot succeed, stop now.
          if (isApiError(error) && (error.status === 401 || error.status === 403)) {
            setPhase("timeout")
            return
          }
          // Transient failure: the webhook may still land, keep listening.
        }
        await sleep(INTERVAL_MS)
      }
      if (!cancelled) setPhase("timeout")
    })()

    return () => {
      cancelled = true
    }
  }, [initialIsPremium, phase, router])

  if (activated) {
    return (
      <p className={`${NOTE} bg-sage-soft text-foreground`}>
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden />
        <span>
          <strong className="font-medium">Payment confirmed.</strong> Premium is
          active on your account — your listings are unlocked.
        </span>
      </p>
    )
  }

  if (phase === "timeout") {
    return (
      <p className={`${NOTE} bg-lavender-soft/70 text-muted-foreground`}>
        <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <span className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Still showing Free? Activation is driven by Stripe&apos;s webhook and
            never by this page — give it a moment and check again.
          </span>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => setPhase("waiting")}
          >
            <RefreshCw aria-hidden />
            Check again
          </Button>
        </span>
      </p>
    )
  }

  return (
    <p className={`${NOTE} bg-lavender-soft/70 text-muted-foreground`}>
      <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-primary" aria-hidden />
      Waiting for Stripe&apos;s webhook to confirm this payment — checking
      automatically…
    </p>
  )
}
