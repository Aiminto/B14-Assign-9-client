"use client"

import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { ImagePlus, Loader2, Save, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { api, errorMessage, uploadImage } from "@/lib/api"
import {
  MAX_SERVICE_IMAGES,
  MAX_UPLOAD_BYTES,
  SERVICE_CATEGORIES,
} from "@/lib/constants"
import type { Service } from "@/lib/types"

interface ServiceFormProps {
  /** Present → edit mode; absent → create mode. */
  service?: Service
}

interface PendingImage {
  file: File
  preview: string
}

/**
 * Create / edit listing form used by the vendor dashboard.
 *
 * Images can be added either by uploading a file or by pasting a URL. The
 * upload endpoint depends on an optional ImgBB key, so a failed upload never
 * discards the rest of the form — the vendor is told and can fall back to a
 * URL (or retry later).
 */
export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [serviceName, setServiceName] = useState(service?.serviceName ?? "")
  const [category, setCategory] = useState<string>(service?.category ?? "")
  const [description, setDescription] = useState(service?.description ?? "")
  const [price, setPrice] = useState(service ? String(service.price) : "")
  const [location, setLocation] = useState(service?.location ?? "")
  const [images, setImages] = useState<string[]>(service?.images ?? [])
  const [pending, setPending] = useState<PendingImage[]>([])
  const [urlDraft, setUrlDraft] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const isEdit = Boolean(service)

  /* ------------------------------------------------------------- images */

  function handlePick(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? [])
    event.target.value = ""

    if (picked.length === 0) return
    const remaining = MAX_SERVICE_IMAGES - images.length - pending.length
    if (remaining <= 0) {
      toast.error(`You can attach at most ${MAX_SERVICE_IMAGES} images.`)
      return
    }

    const accepted: PendingImage[] = []
    for (const file of picked.slice(0, remaining)) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" is not an image and was skipped.`)
        continue
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        toast.error(`"${file.name}" is larger than 5 MB and was skipped.`)
        continue
      }
      accepted.push({ file, preview: URL.createObjectURL(file) })
    }

    if (accepted.length < picked.length) {
      toast.warning("Some files were skipped — see the messages above.")
    }
    setPending((current) => [...current, ...accepted])
  }

  function addFromUrl() {
    const value = urlDraft.trim()
    if (!value) return
    if (!/^https?:\/\//i.test(value)) {
      toast.error("Enter a full image URL starting with http:// or https://")
      return
    }
    if (images.length + pending.length >= MAX_SERVICE_IMAGES) {
      toast.error(`You can attach at most ${MAX_SERVICE_IMAGES} images.`)
      return
    }
    setImages((current) => [...current, value])
    setUrlDraft("")
  }

  function removeImage(index: number, source: "saved" | "pending") {
    if (source === "saved") {
      setImages((current) => current.filter((_, i) => i !== index))
      return
    }
    setPending((current) => {
      const target = current[index]
      if (target) URL.revokeObjectURL(target.preview)
      return current.filter((_, i) => i !== index)
    })
  }

  /* ------------------------------------------------------------- submit */

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const trimmedName = serviceName.trim()
    const trimmedDescription = description.trim()
    const trimmedLocation = location.trim()
    const numericPrice = Number(price)

    if (trimmedName.length < 3) {
      toast.error("Service name must be at least 3 characters.")
      return
    }
    if (!category) {
      toast.error("Please choose a service category.")
      return
    }
    if (trimmedDescription.length < 10) {
      toast.error("Description must be at least 10 characters.")
      return
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Price must be greater than zero.")
      return
    }
    if (trimmedLocation.length < 2) {
      toast.error("Please enter a location.")
      return
    }
    if (images.length + pending.length === 0) {
      toast.error("Add at least one service image.")
      return
    }

    setIsSaving(true)
    try {
      const uploaded: string[] = []
      let uploadFailed = false

      for (const item of pending) {
        try {
          uploaded.push(await uploadImage(item.file))
        } catch {
          uploadFailed = true
        }
      }

      if (uploadFailed) {
        toast.warning(
          uploaded.length > 0
            ? "Some images could not be uploaded — they were left out."
            : "Image uploads are unavailable, so no new files were attached.",
          { description: "Paste an image URL instead, or try again later." }
        )
      }

      const finalImages = [...images, ...uploaded]
      if (finalImages.length === 0) {
        toast.error("No images were available — add one before saving.")
        setIsSaving(false)
        return
      }

      const payload = {
        serviceName: trimmedName,
        category,
        description: trimmedDescription,
        price: numericPrice,
        location: trimmedLocation,
        images: finalImages,
      }

      if (isEdit && service) {
        await api.put<{ service: Service }>(`/services/${service.id}`, payload)
        toast.success("Service updated.")
      } else {
        await api.post<{ service: Service }>("/services", payload)
        toast.success("Service submitted for review.", {
          description: "It appears on Browse Services once an admin approves it.",
        })
      }

      setImages(finalImages)
      setPending((current) => {
        current.forEach((item) => URL.revokeObjectURL(item.preview))
        return []
      })
      router.push("/vendor/services")
      router.refresh()
    } catch (cause) {
      toast.error(errorMessage(cause, "Could not save the service."))
    } finally {
      setIsSaving(false)
    }
  }

  /* ------------------------------------------------------------- render */

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-name">Service name</Label>
          <Input
            id="service-name"
            value={serviceName}
            onChange={(event) => setServiceName(event.target.value)}
            required
            minLength={3}
            maxLength={120}
            placeholder="e.g. Golden Hour Wedding Photography"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-category">Category</Label>
          <Select value={category} onValueChange={(value) => setCategory(value ?? "")}>
            <SelectTrigger id="service-category" className="w-full">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_CATEGORIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="service-price">Price (USD)</Label>
          <Input
            id="service-price"
            type="number"
            min={1}
            step="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            placeholder="1500"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-location">Location</Label>
          <Input
            id="service-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            required
            minLength={2}
            maxLength={120}
            placeholder="e.g. Brooklyn, NY"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="service-description">Description</Label>
          <Textarea
            id="service-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            minLength={10}
            maxLength={3000}
            rows={5}
            placeholder="What's included, how long you cover, what couples can expect…"
          />
        </div>
      </div>

      {/* -------------------------------------------------------- images */}
      <div className="mt-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label>Service images</Label>
          <span className="text-xs text-muted-foreground">
            {images.length + pending.length} / {MAX_SERVICE_IMAGES}
          </span>
        </div>

        {images.length + pending.length > 0 && (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {images.map((src, index) => (
              <li key={`saved-${src}-${index}`} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="aspect-square w-full rounded-lg object-cover ring-1 ring-foreground/10"
                />
                <RemoveButton onClick={() => removeImage(index, "saved")} label="Remove image" />
              </li>
            ))}
            {pending.map((item, index) => (
              <li key={`pending-${item.preview}`} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.preview}
                  alt=""
                  className="aspect-square w-full rounded-lg object-cover ring-1 ring-foreground/10"
                />
                <span className="absolute bottom-1 left-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
                  Uploading…
                </span>
                <RemoveButton onClick={() => removeImage(index, "pending")} label="Remove image" />
              </li>
            ))}
          </ul>
        )}

        <div className="rounded-xl border border-dashed bg-muted/30 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
              <ImagePlus aria-hidden />
              Upload files
            </Button>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Input
                value={urlDraft}
                onChange={(event) => setUrlDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    addFromUrl()
                  }
                }}
                placeholder="…or paste an image URL"
                className="min-w-0 flex-1"
                aria-label="Image URL"
              />
              <Button type="button" variant="outline" onClick={addFromUrl}>
                Add
              </Button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            JPG, PNG or WebP up to 5 MB. A URL works as a fallback when the
            image host is unavailable.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handlePick}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {isSaving ? "Saving…" : isEdit ? "Save changes" : "Submit for review"}
        </Button>
      </div>
    </form>
  )
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
    >
      <X className="size-3.5" aria-hidden />
    </button>
  )
}
