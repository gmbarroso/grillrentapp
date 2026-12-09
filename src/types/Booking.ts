import type { BookingPaymentStatus, BookingStatus } from "./Guest"

export interface Booking {
  id: string
  userId: string
  resourceType: "daily" | "hourly"
  resourceId: string
  resourceName: string
  startTime: string
  endTime: string
  userApartment: string
  userBlock: string
  needTablesAndChairs?: boolean
  bookedOnBehalf?: string
  status?: BookingStatus
  requiresGuestList?: boolean
  bookingFeeCents?: number | null
  paymentStatus?: BookingPaymentStatus
  holdExpiresAt?: string | null
  guestCount?: number
  arrivedCount?: number
}

export interface BookingSectionProps {
  token: string
  onBookingCreated: (createdBooking?: Booking) => void | Promise<void>
}

export interface BatchBookingSlotInput {
  startTime: string
  endTime: string
}

export interface BatchBookingSkippedItem {
  startTime: string
  endTime: string
  reason: string
}

export interface BatchBookingSummary {
  requested: number
  created: number
  skipped: number
}

export interface BatchBookingResponse {
  message: string
  summary: BatchBookingSummary
  created: Booking[]
  skipped: BatchBookingSkippedItem[]
}
