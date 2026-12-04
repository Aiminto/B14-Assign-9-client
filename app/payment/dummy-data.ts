import type { Service, VendorPublic } from "@/lib/types"

/**
 * Stand-in data for the payment flow.
 *
 * The real flow will read a booking created through the API; until the
 * Stripe Checkout page is wired up, `/payment` renders these sample listings
 * and `/payment/booking` renders `DUMMY_BOOKING`, so the whole path
 * (browse → review → pay) can be clicked through end to end.
 */

const VENDOR: VendorPublic = {
  id: "vendor-golden-hour",
  name: "Golden Hour Films",
  image: null,
  businessName: "Golden Hour Films",
  subscriptionPlan: "free",
}

/** Sample listings shown on the payment page — one per category. */
export const DUMMY_SERVICES: Service[] = [
  {
    id: "golden-hour-photography",
    vendorId: VENDOR.id,
    serviceName: "Golden Hour Wedding Photography",
    category: "Photography & Videography",
    description:
      "Eight hours of coverage, a second shooter and an online gallery of every frame from prep to last dance.",
    price: 2400,
    location: "New York, NY",
    images: ["/cat-photography.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-01T10:00:00.000Z",
    updatedAt: "2026-09-01T10:00:00.000Z",
    vendor: VENDOR,
  },
  {
    id: "glasshouse-estate",
    vendorId: VENDOR.id,
    serviceName: "The Glasshouse Estate",
    category: "Wedding Venues",
    description:
      "A glass-walled barn and garden ceremony space in the Hudson Valley, seats up to 200 guests.",
    price: 7800,
    location: "Hudson Valley, NY",
    images: ["/cat-venue.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-02T10:00:00.000Z",
    updatedAt: "2026-09-02T10:00:00.000Z",
    vendor: VENDOR,
  },
  {
    id: "blush-bramble-florals",
    vendorId: VENDOR.id,
    serviceName: "Blush & Bramble Florals",
    category: "Decoration & Florist",
    description:
      "Seasonal bouquets, arch arrangements and tablescapes styled to your palette.",
    price: 1650,
    location: "Brooklyn, NY",
    images: ["/cat-decoration.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-03T10:00:00.000Z",
    updatedAt: "2026-09-03T10:00:00.000Z",
    vendor: VENDOR,
  },
  {
    id: "harvest-table-catering",
    vendorId: VENDOR.id,
    serviceName: "Harvest Table Catering",
    category: "Catering Services",
    description:
      "Family-style menus built from local produce, with a tasting session before the big day.",
    price: 95,
    location: "Philadelphia, PA",
    images: ["/cat-catering.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-04T10:00:00.000Z",
    updatedAt: "2026-09-04T10:00:00.000Z",
    vendor: VENDOR,
  },
  {
    id: "veil-tress-beauty",
    vendorId: VENDOR.id,
    serviceName: "Veil & Tress Bridal Beauty",
    category: "Makeup & Styling",
    description:
      "Hair and makeup trials plus on-location styling that lasts through the last dance.",
    price: 780,
    location: "Boston, MA",
    images: ["/cat-makeup.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-05T10:00:00.000Z",
    updatedAt: "2026-09-05T10:00:00.000Z",
    vendor: VENDOR,
  },
  {
    id: "atelier-nine-couture",
    vendorId: VENDOR.id,
    serviceName: "Atelier Nine Bridal Couture",
    category: "Wedding Fashion",
    description:
      "Made-to-measure gowns and suits with three fittings included.",
    price: 3200,
    location: "Chicago, IL",
    images: ["/cat-fashion.png"],
    status: "approved",
    isActive: true,
    createdAt: "2026-09-06T10:00:00.000Z",
    updatedAt: "2026-09-06T10:00:00.000Z",
    vendor: VENDOR,
  },
]

/** Resolves the service a booking was opened for; falls back to the first. */
export function findDummyService(id?: string): Service {
  return DUMMY_SERVICES.find((service) => service.id === id) ?? DUMMY_SERVICES[0]
}

/** Sample booking attached to whichever listing the customer opened. */
export const DUMMY_BOOKING = {
  reference: "WP-2027-0416",
  eventDate: "2027-06-12",
  eventLocation: "Willow Creek Gardens, Brooklyn, NY",
  customerName: "Jordan Avery",
  customerEmail: "jordan.avery@example.com",
  message: "Golden-hour ceremony, around 80 guests. Second shooter preferred.",
} as const

/** Flat 5% platform fee shown in the order summary. */
export function platformFee(price: number): number {
  return Math.round(price * 0.05 * 100) / 100
}
