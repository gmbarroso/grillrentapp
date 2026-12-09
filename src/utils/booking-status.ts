import type { Booking, BookingStatus } from "../types"
import { BOOKING_DISPLAY_TIMEZONE } from "./booking-datetime"

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: "Confirmado",
  pending_guest_list: "Falta a lista",
  pending_payment: "Falta o pagamento",
}

export const getBookingStatus = (booking: Booking): BookingStatus => booking.status ?? "confirmed"

export const isBookingPending = (booking: Booking) => getBookingStatus(booking) !== "confirmed"

export const bookingHasGuestList = (booking: Booking) => Boolean(booking.requiresGuestList) || (booking.guestCount ?? 0) > 0

export const bookingHasFee = (booking: Booking) => (booking.bookingFeeCents ?? 0) > 0

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

export const formatCurrencyCents = (cents: number) => currencyFormatter.format(cents / 100)

export const formatHoldDeadline = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: BOOKING_DISPLAY_TIMEZONE }).format(new Date(iso))
