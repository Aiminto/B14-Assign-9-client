"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { CalendarDays, MapPin, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api, errorMessage } from "@/lib/api"
import { todayIsoDate } from "@/lib/constants"
import type { Booking } from "@/lib/types"

interface BookingFormProps {
  serviceId: string
}

/**
 * Booking request form shown on the service details page.
 *
 * The vendor is identified server-side from the service itself — the client
 * only ever sends `serviceId`, `eventDate`, `eventLocation` and `message`.
 */
export function BookingForm({ serviceId }: BookingFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const data = new FormData(form)

    const eventDate = String(data.get("eventDate") ?? "")
    const eventLocation = String(data.get("eventLocation") ?? "").trim()
    const message = String(data.get("message") ?? "").trim()

    if (!eventDate) {
      toast.error("Please choose an event date.")
      return
    }
    if (!eventLocation) {
      toast.error("Please enter the event location.")
      return
    }

    setIsSubmitting(true)
    try {
      await api.post<{ booking: Booking }>("/bookings", {
        serviceId,
        eventDate,
        eventLocation,
        message,
      })

      toast.success("Booking request sent!", {
        description: "Track its status from your dashboard.",
      })
      form.reset()
      router.push("/customer/bookings")
      router.refresh()
    } catch (error) {
      toast.error(errorMessage(error, "Could not send the request."))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
    >
      <h2 className="font-heading text-lg font-semibold">Request this service</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Send the details and the vendor will accept or reject your request.
      </p>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="eventDate">Event date</Label>
          <div className="relative">
            <CalendarDays
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="eventDate"
              name="eventDate"
              type="date"
              required
              min={todayIsoDate()}
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="eventLocation">Event location</Label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="eventLocation"
              name="eventLocation"
              required
              minLength={2}
              placeholder="Venue and city"
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="message">Additional message (optional)</Label>
          <Textarea
            id="message"
            name="message"
            rows={3}
            maxLength={1000}
            placeholder="Guest count, style, anything the vendor should know…"
          />
        </div>
      </div>

      <Button type="submit" className="mt-5 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send Booking Request"}
        {!isSubmitting && <Send />}
      </Button>
    </form>
  )
}
