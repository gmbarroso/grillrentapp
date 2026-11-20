import { useReservationPaymentsAvailability } from '../../hooks/booking/useReservationPaymentsAvailability'
import { Link } from 'react-router-dom'
"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"
import { BookingSection, Button, DashboardHomeSkeleton, Modal, MyNextBookedDates, TourPageHint } from "../../components"
import { useAllBookings } from "../../hooks/booking/useAllBookings"
import { useDeleteBooking } from "../../hooks/booking/useDeleteBooking"
import { compareBookingStartAsc, isBookingForCurrentUser, isUpcomingBooking } from "../../utils/booking-visibility"
import { styles as uiStyles } from "./MyReservations.styles"

const MyReservations = () => {
  const reservationPaymentsAvailable = useReservationPaymentsAvailability()
  const { user, token } = useAuth()
  const { showToast } = useToast()
  const { deleteBooking, isLoading: isDeletingBooking } = useDeleteBooking(token ?? "")
  const [bookingToDeleteId, setBookingToDeleteId] = useState<string | null>(null)

  const {
    bookings,
    isLoading,
    isError,
    refreshBookings,
  } = useAllBookings({ initialLimit: 200 })

  useEffect(() => {
    if (isError) {
      showToast("Erro ao carregar as reservas. Por favor, tente novamente.", "error")
    }
  }, [isError, showToast])

  const myBookings = useMemo(() => {
    const now = new Date()

    return [...bookings]
      .filter((booking) => isBookingForCurrentUser(booking, user))
      .filter((booking) => isUpcomingBooking(booking, now))
      .sort(compareBookingStartAsc)
  }, [bookings, user])

  const handleBookingCreated = useCallback(async () => {
    await refreshBookings()
  }, [refreshBookings])

  const handleDeleteBooking = useCallback((bookingId: string) => {
    if (bookings.find(b => b.id === bookingId)?.requiresPaymentManagement) { window.location.assign('/reservation-payments'); return }
    setBookingToDeleteId(bookingId)
  }, [bookings])

  const handleConfirmDeleteBooking = useCallback(
    async (bookingId: string) => {
      const result = await deleteBooking(bookingId)
      if (result.success) {
        await refreshBookings()
        showToast("Reserva cancelada com sucesso.", "success")
        setBookingToDeleteId(null)
        return
      }

      showToast("Erro ao cancelar a reserva. Por favor, tente novamente.", "error")
    },
    [deleteBooking, refreshBookings, showToast],
  )

  if (isLoading && bookings.length === 0) {
    return <DashboardHomeSkeleton />
  }

  return (
    <div className={uiStyles("my-reservations-page")}>
      <TourPageHint
        title="Minhas reservas"
        description="Aqui você cria reservas e acompanha as próximas reservas. Para cancelar, use o botão de remover na reserva e confirme a ação."
        stepIndex={6}
        totalSteps={10}
        backTo="/dashboard?startTour=1&tourStep=5"
        nextTo="/profile?startTour=1&tourStep=7"
      />

      {reservationPaymentsAvailable && <Link to="/reservation-payments" className="tw:rounded-xl tw:border tw:p-4 tw:text-primary tw:block">Reservas com pagamento · pagar e acompanhar →</Link>}
      <MyNextBookedDates
        bookings={myBookings}
        layout="carousel"
        title="Minhas próximas reservas"
        headingLevel="h2"
        emptyMessage="Você não tem reservas."
        onDeleteBooking={handleDeleteBooking}
        isDeletingBooking={isDeletingBooking}
      />

      <div className={uiStyles("my-reservations-booking")}>
        <BookingSection token={token ?? ""} onBookingCreated={handleBookingCreated} />
      </div>

      <Modal isOpen={Boolean(bookingToDeleteId)} onClose={() => setBookingToDeleteId(null)}>
        <div className={uiStyles("confirm-booking-modal")}>
          <h2>Cancelar reserva</h2>
          <p>Deseja realmente cancelar esta reserva?</p>
          <div className={uiStyles("confirm-booking-actions")}>
            <Button variant="secondary" onClick={() => setBookingToDeleteId(null)}>
              Voltar
            </Button>
            <Button
              variant="danger"
              onClick={() => bookingToDeleteId && handleConfirmDeleteBooking(bookingToDeleteId)}
              disabled={isDeletingBooking}
            >
              Cancelar reserva
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default MyReservations
