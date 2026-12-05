"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Ban } from "lucide-react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"

/**
 * Ends the Premium plan immediately.
 *
 * The button only *asks* — the API re-reads the caller's role and plan from
 * MongoDB, so this can only ever cancel the signed-in vendor's own
 * subscription (customers get 403, and a second cancel gets 409).
 * `ConfirmDialog` surfaces any rejection as a toast.
 */
export function CancelSubscriptionButton() {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleCancel() {
    await api.post("/payments/subscription/cancel")
    toast.success("Premium cancelled — you are back on the free plan.")
    router.refresh()
  }

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Ban aria-hidden />
        Cancel plan
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel Premium?"
        description="Premium benefits end immediately and your active services count against the free-plan limit again. Your payment history is kept."
        confirmLabel="Cancel plan"
        onConfirm={handleCancel}
      />
    </>
  )
}
