"use client"

import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { Camera, Loader2, Save } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppSession } from "@/hooks/use-app-session"
import { api, errorMessage, uploadImage } from "@/lib/api"
import { MAX_UPLOAD_BYTES, ROLE_LABELS } from "@/lib/constants"
import type { User } from "@/lib/types"

interface ProfileFormProps {
  /** Fresh copy of the signed-in user, read server-side by the page. */
  user: User
}

/**
 * Profile settings form shared by the vendor, customer and admin dashboards
 * (and the standalone `/profile` page).
 *
 * Only `name`, `image` and — for vendors — `businessName` are submitted: the
 * Express API strips `role`, `isBlocked`, `subscription*` and `email` from the
 * body, and they are rendered read-only here so the restriction is visible.
 */
export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter()
  const { refresh } = useAppSession()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(user.name)
  const [businessName, setBusinessName] = useState(user.businessName ?? "")
  const [image, setImage] = useState<string | null>(user.image ?? null)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const isVendor = user.role === "vendor"

  function handlePick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    if (!picked) return
    if (!picked.type.startsWith("image/")) {
      toast.error("Please choose an image file.")
      return
    }
    if (picked.size > MAX_UPLOAD_BYTES) {
      toast.error("Images must be 5 MB or smaller.")
      return
    }

    setFile(picked)
    const reader = new FileReader()
    reader.onload = () => setPreview(String(reader.result))
    reader.onerror = () => toast.error("That file could not be read.")
    reader.readAsDataURL(picked)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      toast.error("Please enter your name.")
      return
    }
    if (isVendor && !businessName.trim()) {
      toast.error("Vendors need a business name for their listings.")
      return
    }

    setIsSaving(true)
    try {
      let nextImage = image

      if (file) {
        try {
          nextImage = await uploadImage(file)
        } catch (cause) {
          // ImgBB is optional infrastructure — never let it block a save.
          toast.warning("Details saved, but the profile image could not be uploaded.", {
            description: errorMessage(cause, "The image host is unavailable."),
          })
          nextImage = user.image ?? null
        }
      }

      await api.patch<{ user: User }>("/users/me", {
        name: trimmedName,
        image: nextImage ?? "",
        ...(isVendor ? { businessName: businessName.trim() } : {}),
      })

      setImage(nextImage)
      setPreview(null)
      setFile(null)
      if (fileRef.current) fileRef.current.value = ""

      toast.success("Profile updated.")
      refresh()
      router.refresh()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not save your profile."))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
      {/* ------------------------------------------------------- identity */}
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative">
          <Avatar className="size-20 ring-1 ring-foreground/10">
            <AvatarImage src={preview ?? image ?? undefined} alt={name || "Profile"} />
            <AvatarFallback className="text-lg">{initials(name)}</AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Choose a new profile image"
            className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-colors hover:bg-primary/90"
          >
            <Camera className="size-4" aria-hidden />
          </button>
        </div>

        <div className="min-w-0">
          <p className="truncate font-heading text-lg font-semibold">
            {name || "Your profile"}
          </p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
            {isVendor && (
              <Badge variant="outline">
                {user.subscriptionPlan === "premium" ? "Premium plan" : "Free plan"}
              </Badge>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 max-w-56"
            onClick={() => fileRef.current?.click()}
          >
            <Camera aria-hidden />
            <span className="truncate">{file ? file.name : "Choose image"}</span>
          </Button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePick}
      />

      {/* --------------------------------------------------------- fields */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-email">Email address</Label>
          <Input id="profile-email" value={user.email} disabled readOnly />
          <p className="text-xs text-muted-foreground">
            Sign-in email can&apos;t be changed here.
          </p>
        </div>

        {isVendor && (
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="profile-business">Business name</Label>
            <Input
              id="profile-business"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="e.g. Golden Hour Films"
            />
            <p className="text-xs text-muted-foreground">
              Shown to couples on every one of your listings.
            </p>
          </div>
        )}
      </div>

      {/* --------------------------------------- read-only account state */}
      <div className="mt-6 rounded-xl bg-muted/50 p-4">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Managed by WedPlan
        </p>
        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadOnlyField label="Role" value={ROLE_LABELS[user.role]} />
          <ReadOnlyField
            label="Subscription"
            value={user.subscriptionPlan === "premium" ? "Premium" : "Free"}
          />
          <ReadOnlyField
            label="Account status"
            value={user.isBlocked ? "Blocked" : "Active"}
          />
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Roles and subscriptions are changed by administrators and the payment
          system — they can&apos;t be edited from a profile.
        </p>
      </div>

      <div className="mt-6 flex justify-end">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {isSaving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{value}</dd>
    </div>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
