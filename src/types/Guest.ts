export interface Guest {
  id: string
  name: string
  document?: string | null
  arrivedAt?: string | null
}

export type BookingStatus = "confirmed" | "pending_guest_list" | "pending_payment"

export type BookingPaymentStatus = "not_required" | "pending" | "processing" | "paid"

export interface DoormanAccount {
  id: string
  name: string
  username: string
  createdAt: string
}
