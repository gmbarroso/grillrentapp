import { useNavigate } from "react-router-dom"
import type { Booking } from "../../types"
import MyNextBookedDates from "../../components/MyNextBookedDates/MyNextBookedDates"
import { GUEST_LIST_FEATURE_ENABLED } from "../../utils/features"

interface DashboardBookingsProps { bookings: Booking[]; onViewBookings: () => void }
export default function DashboardBookings({ bookings, onViewBookings }: DashboardBookingsProps) {
  const navigate = useNavigate()
  const openBookingDetails = (booking: Booking) => navigate(`/mybookeddates?reserva=${encodeURIComponent(booking.id)}`)
  return <MyNextBookedDates id="reservas" bookings={bookings} actionLabel="Minhas reservas" onActionClick={onViewBookings} emptyActionLabel="Fazer uma reserva" onOpenBookingDetails={GUEST_LIST_FEATURE_ENABLED ? openBookingDetails : undefined} />
}
