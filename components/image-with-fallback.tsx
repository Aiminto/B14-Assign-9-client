"use client"

import Image from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"

import { cn } from "@/lib/utils"

interface AppImageProps {
  src?: string | null
  alt: string
  className?: string
  /** Set when the image should cover its relatively-positioned parent. */
  fill?: boolean
  width?: number
  height?: number
  sizes?: string
  priority?: boolean
}

/**
 * `next/image` with a graceful fallback.
 *
 * Vendor uploads live on ImgBB, so a URL can 404 or be removed at any time;
 * instead of a broken-image glyph the user gets an on-palette placeholder.
 */
export function AppImage({
  src,
  alt,
  className,
  fill = false,
  width,
  height,
  sizes,
  priority,
}: AppImageProps) {
  const [failed, setFailed] = useState(false)
  const missing = !src || failed

  if (missing) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "grid place-items-center bg-linear-to-br from-sage-soft to-lavender-soft text-muted-foreground",
          fill && "absolute inset-0",
          className
        )}
      >
        <ImageOff className="size-5" aria-hidden />
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      sizes={sizes}
      priority={priority}
      className={cn(fill && "object-cover", className)}
      onError={() => setFailed(true)}
    />
  )
}
