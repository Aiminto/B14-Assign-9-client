/**
 * Shared, framework-agnostic constants for the WedPlan client.
 *
 * Values here mirror the server contract in `../../assign-9-server/README.md`
 * — if they drift, the app breaks, so treat that document as the source of
 * truth.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"

/** Base origin of this Next.js app (used for absolute redirects). */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

/* ------------------------------------------------------------------ roles */

export const ROLES = ["customer", "vendor", "admin"] as const
export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

/* ------------------------------------------------------- service categories */

export const SERVICE_CATEGORIES = [
  {
    value: "Photography & Videography",
    label: "Photography & Videography",
    slug: "photography",
    image: "/cat-photography.png",
    blurb: "Cinematic films and timeless stills for your big day.",
    icon: "Camera",
  },
  {
    value: "Wedding Venues",
    label: "Wedding Venues",
    slug: "venue",
    image: "/cat-venue.png",
    blurb: "Ballrooms, gardens and barns for every kind of celebration.",
    icon: "Landmark",
  },
  {
    value: "Decoration & Florist",
    label: "Decoration & Florist",
    slug: "decoration",
    image: "/cat-decoration.png",
    blurb: "Floral arches, tablescapes and full styling concepts.",
    icon: "Flower2",
  },
  {
    value: "Catering Services",
    label: "Catering Services",
    slug: "catering",
    image: "/cat-catering.png",
    blurb: "Menus, tasting sessions and service for guests of any size.",
    icon: "UtensilsCrossed",
  },
  {
    value: "Makeup & Styling",
    label: "Makeup & Styling",
    slug: "makeup",
    image: "/cat-makeup.png",
    blurb: "Bridal beauty, hair and party styling that lasts all night.",
    icon: "Sparkles",
  },
  {
    value: "Wedding Fashion",
    label: "Wedding Fashion",
    slug: "fashion",
    image: "/cat-fashion.png",
    blurb: "Gowns, suits and accessories for the whole wedding party.",
    icon: "Shirt",
  },
] as const

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]["value"]

export const CATEGORY_VALUES = SERVICE_CATEGORIES.map((c) => c.value) as ServiceCategory[]

export function categoryMeta(value: string) {
  return SERVICE_CATEGORIES.find((c) => c.value === value)
}

/* ------------------------------------------------------------------ enums */

export const SERVICE_STATUSES = ["pending", "approved", "rejected"] as const
export type ServiceStatus = (typeof SERVICE_STATUSES)[number]

export const BOOKING_STATUSES = ["pending", "accepted", "rejected", "cancelled"] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const TRANSACTION_STATUSES = ["pending", "paid", "failed"] as const
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

export const PLANS = ["free", "premium"] as const
export type Plan = (typeof PLANS)[number]

/* ------------------------------------------------------------------ limits */

/** Free-plan vendors may keep at most this many active services. */
export const FREE_PLAN_SERVICE_LIMIT = 3

export const PAGE_SIZE = 12

export const MAX_SERVICE_IMAGES = 10
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

export const SORT_OPTIONS = [
  { value: "", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const

/* ------------------------------------------------------------- formatting */

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

const centsFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/**
 * Formats a Stripe minor-unit amount (cents) — transactions store what
 * Checkout charged, e.g. `4900` → `$49`.
 */
export function formatCents(cents: number): string {
  return centsFormatter.format(cents / 100)
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
})

/** Formats an ISO date string (or Date) as e.g. `Mar 4, 2026`. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  return dateFormatter.format(date)
}

/** Formats only the `YYYY-MM-DD` part without timezone shifting. */
export function formatEventDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number)
  if (!y || !m || !d) return value
  return dateFormatter.format(new Date(y, m - 1, d))
}

/** Today's date as `YYYY-MM-DD`, used as the min date on booking forms. */
export function todayIsoDate(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/* ------------------------------------------------------------ nav manifests */

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse-services", label: "Browse Services" },
] as const

export const FOOTER_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse-services", label: "Browse Services" },
  { href: "/sign-in", label: "Sign In" },
  { href: "/sign-up", label: "Sign Up" },
] as const

export const FOOTER_CONTACT = {
  address: "14 Rosewood Avenue, Suite 200",
  city: "Brooklyn, NY 11201",
  phone: "+1 (212) 555-0184",
  email: "hello@wedplan.example",
} as const

export const FOOTER_SOCIALS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Pinterest", href: "https://pinterest.com" },
  { label: "X", href: "https://x.com" },
] as const

/* ---------------------------------------------------------------- helpers */

/** Maps a role to the dashboard root the user should be sent to. */
export function dashboardHome(role: Role): string {
  switch (role) {
    case "admin":
      return "/admin"
    case "vendor":
      return "/vendor"
    default:
      return "/customer"
  }
}
