/**
 * Wire types for the WedPlan API (`../../assign-9-server/README.md`).
 *
 * The Express server serializes Mongo documents with `serialize()` /
 * `serializeUser()`, which keep `_id` and add `id`; clients read `.id`
 * everywhere.
 */

import type {
  BookingStatus,
  Plan,
  Role,
  ServiceCategory,
  ServiceStatus,
  TransactionStatus,
} from "./constants"

/* ------------------------------------------------------------- envelope */

export interface ApiSuccess<T> {
  success: true
  data: T
  message?: string
}

export interface ApiFailure {
  success: false
  error: string
  details?: unknown
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure

/* --------------------------------------------------------------- users */

export interface User {
  id: string
  name: string
  email: string
  image: string | null
  role: Role
  isBlocked: boolean
  businessName: string | null
  subscriptionPlan: Plan
  subscriptionExpiresAt: string | null
  createdAt?: string
  updatedAt?: string
}

/** Vendor projection attached to public service listings. */
export interface VendorPublic {
  id: string
  name: string
  image: string | null
  businessName: string | null
  subscriptionPlan: Plan
}

/** Slimmer vendor projection attached to bookings. */
export interface BookingVendor {
  id: string
  name: string
  image: string | null
  businessName: string | null
}

/* ------------------------------------------------------------- services */

export interface Service {
  id: string
  _id?: string
  vendorId: string
  serviceName: string
  category: ServiceCategory
  description: string
  price: number
  location: string
  images: string[]
  status: ServiceStatus
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Present on list/detail reads; absent right after `POST /services`. */
  vendor?: VendorPublic | null
}

export interface Paginated {
  total: number
  page: number
  pages: number
}

export type ServiceListPayload = Paginated & {
  services: Service[]
}

export interface ServiceListParams {
  search?: string
  category?: string
  location?: string
  sort?: "price_asc" | "price_desc" | ""
  status?: ServiceStatus
  vendorId?: string
  page?: number
  limit?: number
}

/* -------------------------------------------------------------- bookings */

export interface BookingService {
  id: string
  serviceName: string
  images: string[]
  price: number
  category: ServiceCategory
}

export interface BookingCustomer {
  id: string
  name: string
  email: string
  image: string | null
}

export interface Booking {
  id: string
  _id?: string
  serviceId: string
  vendorId: string
  customerId: string
  eventDate: string
  eventLocation: string
  message: string
  status: BookingStatus
  createdAt: string
  service?: BookingService | null
  customer?: BookingCustomer | null
  vendor?: BookingVendor | null
}

export interface BookingInput {
  serviceId: string
  eventDate: string
  eventLocation: string
  message?: string
}

/* ----------------------------------------------------------- transactions */

export interface Transaction {
  id: string
  _id?: string
  vendorId: string
  plan: "premium"
  amount: number
  currency: string
  stripeSessionId: string
  stripeSubscriptionId: string | null
  status: TransactionStatus
  createdAt: string
  vendor?: BookingCustomer | null
}

/* ---------------------------------------------------------------- stats */

export interface VendorStats {
  role: "vendor"
  totalServices: number
  activeServices: number
  pendingRequests: number
  acceptedBookings: number
  plan: Plan
}

export interface CustomerStats {
  role: "customer"
  totalRequests: number
  pendingBookings: number
  acceptedBookings: number
  rejectedBookings: number
}

export interface AdminStats {
  role: "admin"
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  totalServices: number
  pendingServices: number
  totalTransactions: number
}

export type Stats = VendorStats | CustomerStats | AdminStats

/* ------------------------------------------------------------ payments */

export interface Subscription {
  plan: Plan
  expiresAt: string | null
  isPremium: boolean
}

/* ------------------------------------------------------------- payload */

export interface UserListPayload extends Paginated {
  users: User[]
}

export interface TransactionListPayload extends Paginated {
  transactions: Transaction[]
}
