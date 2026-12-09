import { useEffect, useRef, useState } from "react"
import { CalendarDays, Check, CreditCard, Loader2, Timer } from "lucide-react"
import type { Booking } from "../../types"
import { useGuestList } from "../../hooks/guestList/useGuestList"
import { useBookingPayment } from "../../hooks/booking/useBookingPayment"
import { useToast } from "../../context/ToastContext"
import { formatBookingDate } from "../../utils/booking-datetime"
import { BOOKING_STATUS_LABELS, bookingHasFee, formatCurrencyCents, formatHoldDeadline, getBookingStatus } from "../../utils/booking-status"
import Modal from "../Modal/Modal"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import GuestListEditor from "./GuestListEditor"

interface BookingCompletionDialogProps {
  booking: Booking | null
  onClose: () => void
  onBookingChanged: () => void | Promise<unknown>
}

const PAYMENT_POLL_MS = 2000

function StepHeading({ index, title, done }: { index: number; title: string; done: boolean }) {
  return (
    <h3 className="tw:flex tw:items-center tw:gap-2 tw:text-base tw:font-semibold">
      <span
        className={`tw:flex tw:size-6 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:text-xs tw:font-semibold ${done ? "tw:bg-success tw:text-background" : "tw:bg-muted tw:text-muted-foreground"}`}
        aria-hidden="true"
      >
        {done ? <Check className="tw:size-3.5" strokeWidth={3} /> : index}
      </span>
      {title}
      {done && <span className="tw:sr-only">(concluído)</span>}
    </h3>
  )
}

function BookingCompletionContent({ booking, onBookingChanged }: { booking: Booking; onBookingChanged: BookingCompletionDialogProps["onBookingChanged"] }) {
  const { showToast } = useToast()
  const [pollMs, setPollMs] = useState(0)
  const { guests, booking: liveBooking, isLoading, addGuests, removeGuest } = useGuestList(booking.id, { refreshInterval: pollMs })
  const { startPayment, isStarting } = useBookingPayment()
  const current = liveBooking ?? booking
  const status = getBookingStatus(current)
  const hasFee = bookingHasFee(current)
  const isProcessingPayment = current.paymentStatus === "processing"
  const previousStatusRef = useRef(status)

  useEffect(() => {
    setPollMs(isProcessingPayment ? PAYMENT_POLL_MS : 0)
  }, [isProcessingPayment])

  useEffect(() => {
    if (previousStatusRef.current === status) return
    previousStatusRef.current = status
    void onBookingChanged()
    if (status === "confirmed") showToast("Reserva confirmada.", "success")
  }, [onBookingChanged, showToast, status])

  const handlePay = async () => {
    try {
      await startPayment(current.id)
      setPollMs(PAYMENT_POLL_MS)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Não foi possível iniciar o pagamento.", "error")
    }
  }

  const listDone = guests.length > 0
  const paymentDone = current.paymentStatus === "paid"

  return (
    <div className="tw:flex tw:flex-col tw:gap-5">
      <header className="tw:flex tw:flex-col tw:gap-2 tw:pr-8">
        <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <h2 className="tw:text-lg tw:font-semibold">{current.resourceName}</h2>
          <Badge
            variant="outline"
            className={status === "confirmed" ? "tw:border-success/20 tw:bg-success/10 tw:text-success" : "tw:border-warning/20 tw:bg-warning/10 tw:text-foreground"}
          >
            {status === "confirmed" && <Check aria-hidden="true" />}
            {BOOKING_STATUS_LABELS[status]}
          </Badge>
        </div>
        <p className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:text-muted-foreground">
          <CalendarDays className="tw:size-4" aria-hidden="true" />
          {formatBookingDate(current.startTime, "pt-BR")} · Dia inteiro
        </p>
        {status !== "confirmed" && current.holdExpiresAt && (
          <p className="tw:flex tw:items-start tw:gap-2 tw:rounded-md tw:bg-warning/10 tw:px-3 tw:py-2 tw:text-sm tw:leading-relaxed">
            <Timer className="tw:mt-0.5 tw:size-4 tw:shrink-0" aria-hidden="true" />
            <span>
              A data fica guardada para você até <strong>{formatHoldDeadline(current.holdExpiresAt)}</strong>. Conclua as etapas abaixo para confirmar.
            </span>
          </p>
        )}
      </header>

      {current.requiresGuestList && (
        <section className="tw:flex tw:flex-col tw:gap-3">
          <StepHeading index={1} title="Lista de convidados" done={listDone} />
          <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
            A portaria só libera a entrada de quem estiver nesta lista. Você pode editá-la até o dia do evento.
          </p>
          <GuestListEditor guests={guests} isLoading={isLoading} onAddGuests={addGuests} onRemoveGuest={removeGuest} />
        </section>
      )}

      {hasFee && (
        <section className="tw:flex tw:flex-col tw:gap-3 tw:border-t tw:border-border tw:pt-5">
          <StepHeading index={current.requiresGuestList ? 2 : 1} title="Taxa de reserva" done={paymentDone} />
          {paymentDone ? (
            <p className="tw:text-sm tw:text-muted-foreground">Pagamento de {formatCurrencyCents(current.bookingFeeCents ?? 0)} confirmado.</p>
          ) : isProcessingPayment ? (
            <p role="status" className="tw:flex tw:items-center tw:gap-2 tw:text-sm">
              <Loader2 className="tw:size-4 tw:animate-spin tw:text-primary" aria-hidden="true" />
              Aguardando a confirmação do pagamento. Pode fechar esta janela; a reserva é confirmada automaticamente.
            </p>
          ) : (
            <div className="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
              <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
                {current.requiresGuestList && !listDone
                  ? "Adicione pelo menos um convidado para liberar o pagamento."
                  : "A reserva é confirmada assim que o pagamento for aprovado."}
              </p>
              <Button type="button" className="tw:h-11 tw:shrink-0" onClick={handlePay} disabled={isStarting || (current.requiresGuestList && !listDone)}>
                <CreditCard aria-hidden="true" /> Pagar {formatCurrencyCents(current.bookingFeeCents ?? 0)}
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default function BookingCompletionDialog({ booking, onClose, onBookingChanged }: BookingCompletionDialogProps) {
  return (
    <Modal isOpen={Boolean(booking)} onClose={onClose} className="tw:sm:max-w-2xl">
      {booking && <BookingCompletionContent key={booking.id} booking={booking} onBookingChanged={onBookingChanged} />}
    </Modal>
  )
}
