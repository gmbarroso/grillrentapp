export interface Booking {
  requiresPaymentManagement?: boolean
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
}

export interface BookingSectionProps {
  token: string
  onBookingCreated: () => void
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
