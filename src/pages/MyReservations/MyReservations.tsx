import { useOrganizationSettings } from '../../hooks/organization/useOrganizationSettings'
import { usePaidReservations } from '../../hooks/booking/usePaidReservations'
import {
  money,
  reservationReturnDestination,
} from '../../utils/reservationPayments'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { Booking } from '../../types'
import { useReservationPaymentsAvailability } from '../../hooks/booking/useReservationPaymentsAvailability'
import { Link } from 'react-router-dom'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  BookingSection,
  Button,
  DashboardHomeSkeleton,
  Modal,
  MyNextBookedDates,
  TourPageHint,
} from '../../components'
import { useAllBookings } from '../../hooks/booking/useAllBookings'
import { useDeleteBooking } from '../../hooks/booking/useDeleteBooking'
import {
  compareBookingStartAsc,
  isBookingForCurrentUser,
  isUpcomingBooking,
} from '../../utils/booking-visibility'
import { styles as uiStyles } from './MyReservations.styles'

const MyReservations = () => {
  const { organization } = useOrganizationSettings()
  const timeZone = organization?.timezone || 'America/Sao_Paulo'
  const reservationPaymentsAvailable = useReservationPaymentsAvailability()
  const paidReservations = usePaidReservations(reservationPaymentsAvailable)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const paymentReturn = params.get('payment')
  const returnedPayment = paidReservations.reservations.find(
    (row) => row.id === params.get('reservation'),
  )
  useEffect(() => {
    if (
      paymentReturn === 'pending' &&
      returnedPayment &&
      (returnedPayment.paymentFailed ||
        ['expired', 'canceled'].includes(returnedPayment.state))
    )
      navigate(reservationReturnDestination(returnedPayment, false), {
        replace: true,
      })
  }, [paymentReturn, returnedPayment, navigate])
  const { user, token } = useAuth()
  const { showToast } = useToast()
  const { deleteBooking, isLoading: isDeletingBooking } = useDeleteBooking(
    token ?? '',
  )
  const [bookingToDeleteId, setBookingToDeleteId] = useState<string | null>(
    null,
  )

  const { bookings, isLoading, isError, refreshBookings } = useAllBookings({
    initialLimit: 200,
  })

  useEffect(() => {
    if (isError) {
      showToast(
        'Erro ao carregar as reservas. Por favor, tente novamente.',
        'error',
      )
    }
  }, [isError, showToast])

  const myBookings = useMemo(() => {
    const now = new Date()

    const combined = new Map(bookings.map((booking) => [booking.id, booking]))
    for (const row of paidReservations.reservations) {
      if (row.state !== 'confirmed' || combined.has(row.id)) continue
      combined.set(row.id, {
        id: row.id,
        userId: user?.id || '',
        resourceId: row.resourceId,
        resourceName: row.resourceName || 'Reserva',
        resourceType: row.resourceType || 'hourly',
        startTime: row.startTime,
        endTime: row.endTime,
        userApartment: user?.apartment || '',
        userBlock: String(user?.block || ''),
        requiresPaymentManagement: true,
      } as Booking)
    }
    return [...combined.values()]
      .filter((booking) => isBookingForCurrentUser(booking, user))
      .filter((booking) => isUpcomingBooking(booking, now))
      .sort(compareBookingStartAsc)
  }, [bookings, user, paidReservations.reservations])

  const handleBookingCreated = useCallback(async () => {
    await Promise.all([refreshBookings(), paidReservations.mutate()])
  }, [refreshBookings, paidReservations.mutate])

  const handleDeleteBooking = useCallback(
    (bookingId: string) => {
      if (
        paidReservations.reservations.some((row) => row.id === bookingId) ||
        bookings.find((b) => b.id === bookingId)?.requiresPaymentManagement
      ) {
        window.location.assign('/reservation-payments')
        return
      }
      setBookingToDeleteId(bookingId)
    },
    [bookings, paidReservations.reservations],
  )

  const handleConfirmDeleteBooking = useCallback(
    async (bookingId: string) => {
      const result = await deleteBooking(bookingId)
      if (result.success) {
        await refreshBookings()
        showToast('Reserva cancelada com sucesso.', 'success')
        setBookingToDeleteId(null)
        return
      }

      showToast(
        'Erro ao cancelar a reserva. Por favor, tente novamente.',
        'error',
      )
    },
    [deleteBooking, refreshBookings, showToast],
  )

  if (isLoading && bookings.length === 0) {
    return <DashboardHomeSkeleton />
  }

  return (
    <div className={uiStyles('my-reservations-page')}>
      <TourPageHint
        title="Minhas reservas"
        description="Aqui você cria reservas e acompanha as próximas reservas. Para cancelar, use o botão de remover na reserva e confirme a ação."
        stepIndex={6}
        totalSteps={10}
        backTo="/dashboard?startTour=1&tourStep=5"
        nextTo="/profile?startTour=1&tourStep=7"
      />

      {reservationPaymentsAvailable && (
        <Link
          to="/reservation-payments"
          className="tw:rounded-xl tw:border tw:p-4 tw:text-primary tw:block"
        >
          Histórico de reservas com pagamento →
        </Link>
      )}
      {['confirmed', 'pending'].includes(params.get('payment') || '') &&
        paidReservations.reservations.some(
          (row) =>
            row.id === params.get('reservation') && row.state === 'confirmed',
        ) && (
          <p
            role="status"
            className="tw:rounded-xl tw:border tw:border-success/30 tw:bg-success/10 tw:p-4"
          >
            Pagamento aprovado. Sua reserva está confirmada.
          </p>
        )}
      {paymentReturn === 'pending' &&
        returnedPayment &&
        !returnedPayment.paymentFailed &&
        ['pending_payment', 'processing'].includes(returnedPayment.state) && (
          <p role="status" className="tw:rounded-xl tw:border tw:p-4">
            Aguardando aprovação do pagamento. Sua tentativa de reserva está
            registrada abaixo; a confirmação será atualizada automaticamente.
          </p>
        )}
      {paidReservations.error && (
        <p role="alert">
          Não foi possível atualizar as reservas com pagamento.{' '}
          <button
            className="tw:text-primary tw:underline"
            onClick={() => void paidReservations.mutate()}
          >
            Tentar novamente
          </button>
        </p>
      )}
      {paidReservations.reservations.some((row) =>
        ['pending_payment', 'processing'].includes(row.state),
      ) && (
        <section
          className="tw:space-y-3 tw:rounded-xl tw:border tw:bg-card tw:p-5"
          aria-label="Reservas com pagamento pendente"
        >
          <h2 className="tw:text-lg tw:font-semibold">
            Reservas aguardando confirmação
          </h2>
          {paidReservations.reservations
            .filter((row) =>
              ['pending_payment', 'processing'].includes(row.state),
            )
            .map((row) => (
              <article
                key={row.id}
                className="tw:space-y-2 tw:rounded-lg tw:border tw:p-4"
              >
                <div className="tw:flex tw:flex-wrap tw:justify-between tw:gap-2">
                  <h3 className="tw:font-semibold">{row.resourceName}</h3>
                  <strong>{money(row.amountCents)}</strong>
                </div>
                <p className="tw:text-sm">
                  {new Date(row.startTime).toLocaleString('pt-BR', {
                    timeZone,
                  })}{' '}
                  —{' '}
                  {new Date(row.endTime).toLocaleString('pt-BR', { timeZone })}
                </p>
                <p>
                  {row.state === 'processing'
                    ? 'Aguardando aprovação'
                    : row.paymentFailed
                      ? 'Pagamento não concluído'
                      : 'Aguardando pagamento'}
                </p>
                <Link
                  to={`/reservation-payments?reservation=${row.id}`}
                  className="tw:text-sm tw:text-primary tw:underline"
                >
                  {row.state === 'processing'
                    ? 'Acompanhar pagamento'
                    : row.paymentFailed
                      ? 'Tentar novamente'
                      : 'Pagar e acompanhar'}
                </Link>
              </article>
            ))}
        </section>
      )}
      <MyNextBookedDates
        bookings={myBookings}
        layout="carousel"
        title="Minhas próximas reservas"
        headingLevel="h2"
        emptyMessage="Você não tem reservas."
        onDeleteBooking={handleDeleteBooking}
        isDeletingBooking={isDeletingBooking}
      />

      <div className={uiStyles('my-reservations-booking')}>
        <BookingSection
          token={token ?? ''}
          onBookingCreated={handleBookingCreated}
        />
      </div>

      <Modal
        isOpen={Boolean(bookingToDeleteId)}
        onClose={() => setBookingToDeleteId(null)}
      >
        <div className={uiStyles('confirm-booking-modal')}>
          <h2>Cancelar reserva</h2>
          <p>Deseja realmente cancelar esta reserva?</p>
          <div className={uiStyles('confirm-booking-actions')}>
            <Button
              variant="secondary"
              onClick={() => setBookingToDeleteId(null)}
            >
              Voltar
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                bookingToDeleteId &&
                handleConfirmDeleteBooking(bookingToDeleteId)
              }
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
