"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"
import { BookingSection, Button, DashboardHomeSkeleton, Modal, MyNextBookedDates, TourPageHint } from "../../components"
import { useAllBookings } from "../../hooks/booking/useAllBookings"
import { useDeleteBooking } from "../../hooks/booking/useDeleteBooking"
import { compareBookingStartAsc, isBookingForCurrentUser, isUpcomingBooking } from "../../utils/booking-visibility"
import { styles as uiStyles } from "./MyReservations.styles"
import { useSearchParams } from "react-router-dom"
import BookingCompletionDialog from "../../components/GuestList/BookingCompletionDialog"
import type { Booking } from "../../types"
import { isBookingPending } from "../../utils/booking-status"
import { GUEST_LIST_FEATURE_ENABLED } from "../../utils/features"

const MyReservations = () => {
  const { user, token } = useAuth()
  const { showToast } = useToast()
  const { deleteBooking, isLoading: isDeletingBooking } = useDeleteBooking(token ?? "")
  const [bookingToDeleteId, setBookingToDeleteId] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [pendingCreatedBooking, setPendingCreatedBooking] = useState<Booking | null>(null)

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

  const openBookingId = GUEST_LIST_FEATURE_ENABLED ? searchParams.get("reserva") : null
  const bookingInDialog = useMemo(() => {
    if (!openBookingId) return null
    if (pendingCreatedBooking?.id === openBookingId) return pendingCreatedBooking
    return bookings.find((booking) => booking.id === openBookingId) ?? null
  }, [bookings, openBookingId, pendingCreatedBooking])

  const openBookingDetails = useCallback(
    (booking: Booking) => {
      setSearchParams((params) => {
        params.set("reserva", booking.id)
        return params
      })
    },
    [setSearchParams],
  )

  const closeBookingDetails = useCallback(() => {
    setPendingCreatedBooking(null)
    setSearchParams((params) => {
      params.delete("reserva")
      return params
    }, { replace: true })
  }, [setSearchParams])

  const handleBookingCreated = useCallback(async (createdBooking?: Booking) => {
    await refreshBookings()
    if (GUEST_LIST_FEATURE_ENABLED && createdBooking && isBookingPending(createdBooking)) {
      setPendingCreatedBooking(createdBooking)
      openBookingDetails(createdBooking)
    }
  }, [openBookingDetails, refreshBookings])

  const handleDeleteBooking = useCallback((bookingId: string) => {
    setBookingToDeleteId(bookingId)
  }, [])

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
        backTo="/?startTour=1&tourStep=5"
        nextTo="/profile?startTour=1&tourStep=7"
      />

      <MyNextBookedDates
        bookings={myBookings}
        layout="carousel"
        title="Minhas próximas reservas"
        headingLevel="h2"
        emptyMessage="Você não tem reservas."
        onDeleteBooking={handleDeleteBooking}
        isDeletingBooking={isDeletingBooking}
        onOpenBookingDetails={GUEST_LIST_FEATURE_ENABLED ? openBookingDetails : undefined}
      />

      {GUEST_LIST_FEATURE_ENABLED && (
        <BookingCompletionDialog booking={bookingInDialog} onClose={closeBookingDetails} onBookingChanged={refreshBookings} />
      )}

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
