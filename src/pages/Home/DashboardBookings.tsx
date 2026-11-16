import type { Booking } from "../../types"
import MyNextBookedDates from "../../components/MyNextBookedDates/MyNextBookedDates"

interface DashboardBookingsProps { bookings: Booking[]; onViewBookings: () => void }
export default function DashboardBookings({ bookings, onViewBookings }: DashboardBookingsProps) {
  return <MyNextBookedDates id="reservas" bookings={bookings} actionLabel="Minhas reservas" onActionClick={onViewBookings} emptyActionLabel="Fazer uma reserva" />
}
