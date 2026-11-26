import { useReservationAccess } from '../../hooks/booking/useReservationAccess'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LegalAcceptance from '../LegalAcceptance/LegalAcceptance'
import { Button } from '../ui/button'
import {
  acceptanceFor,
  goToStripe,
  money,
  reservationRequest,
  type LegalDocument,
  type PaidReservation,
  type ReservationQuote,
} from '../../utils/reservationPayments'

type Selection = {
  resourceId: string
  startTime: string
  endTime: string
  needTablesAndChairs?: boolean
}
export default function PaidReservationConfirmation({
  selection,
  resourceName,
  timeZone,
  document,
  onClose,
}: {
  selection: Selection
  resourceName: string
  timeZone: string
  document: LegalDocument | null
  onClose: () => void
}) {
  const { canReserve, message: accessMessage } = useReservationAccess()
  const [quote, setQuote] = useState<ReservationQuote | null>(null)
  const [accepted, setAccepted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reservation, setReservation] = useState<PaidReservation | null>(null)
  const key = useRef(crypto.randomUUID())
  const [retry, setRetry] = useState(0)
  useEffect(() => setAccepted(false), [document?.sha256])
  useEffect(() => {
    let current = true
    setError('')
    setQuote(null)
    void reservationRequest<ReservationQuote>('quote', {
      resourceId: selection.resourceId,
      startTime: selection.startTime,
      endTime: selection.endTime,
    })
      .then((value) => {
        if (current) setQuote(value)
      })
      .catch((e) => {
        if (current) setError(e.message)
      })
    return () => {
      current = false
    }
  }, [selection, retry, document?.sha256])
  const confirm = async () => {
    if (busy || !canReserve || !quote || !document || !accepted) return
    setBusy(true)
    setError('')
    try {
      const row =
        reservation ??
        (await reservationRequest<PaidReservation>(
          'reservations',
          {
            ...selection,
            quoteHash: quote.quoteHash,
            acceptance: acceptanceFor(document),
          },
          key.current,
        ))
      setReservation(row)
      const checkout = await reservationRequest<{ url: string }>(
        `reservations/${row.id}/checkout`,
        {},
      )
      goToStripe(checkout.url)
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Não foi possível iniciar o pagamento. Tente novamente.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:gap-4 tw:overflow-y-auto tw:p-4">
        <div>
          <h3 className="tw:font-semibold">{resourceName}</h3>
          <p className="tw:text-sm">
            {new Date(selection.startTime).toLocaleString('pt-BR', {
              timeZone,
            })}{' '}
            —{' '}
            {new Date(selection.endTime).toLocaleString('pt-BR', { timeZone })}
          </p>
        </div>
        <div className="tw:space-y-2 tw:rounded-lg tw:border tw:border-primary/30 tw:bg-primary/5 tw:p-4">
          <p className="tw:font-semibold">
            Este recurso só pode ser reservado mediante pagamento.
          </p>
          <p className="tw:text-sm">
            Ao confirmar, você será direcionado ao Checkout da Stripe para
            escolher a forma de pagamento disponível. A reserva será confirmada
            após a aprovação do pagamento.
          </p>
        </div>
        {!canReserve && (
          <p
            role="alert"
            className="tw:rounded-lg tw:bg-warning/10 tw:p-3 tw:text-sm"
          >
            {accessMessage}
          </p>
        )}
        {error && (
          <div
            role="alert"
            className="tw:space-y-2 tw:rounded-lg tw:bg-destructive/10 tw:p-3 tw:text-sm"
          >
            <p>{error}</p>
            {!quote && (
              <Button
                variant="outline"
                onClick={() => setRetry((value) => value + 1)}
              >
                Tentar novamente
              </Button>
            )}
            {reservation && (
              <Link
                to={`/reservation-payments?reservation=${reservation.id}`}
                className="tw:text-primary tw:underline"
              >
                Ver tentativa no histórico
              </Link>
            )}
          </div>
        )}
        {!quote && !error && (
          <p role="status">Consultando valor e condições…</p>
        )}
        {quote && (
          <>
            <p className="tw:text-xl tw:font-semibold">
              Valor da reserva: {money(quote.quote.amountCents)}
            </p>
            <p className="tw:text-sm">
              Prazo para pagar:{' '}
              {new Date(quote.quote.paymentDueAt).toLocaleString('pt-BR', {
                timeZone,
              })}
              . O horário fica bloqueado temporariamente durante esse prazo.
            </p>
            <p className="tw:text-sm">
              Cancelamento: devolução de {quote.cancellation.refundPercent}% com
              pelo menos {quote.cancellation.beforeStartMinutes} minutos de
              antecedência. Fora desse prazo, não há devolução automática;
              pedidos de atendimento permanecem disponíveis.
            </p>
            {document ? (
              <LegalAcceptance
                document={document}
                accepted={accepted}
                onChange={setAccepted}
                disabled={busy}
                label="Li e aceito as condições desta reserva e sua política de pagamento e cancelamento."
              />
            ) : (
              <p role="alert">
                As condições de contratação ainda não foram publicadas. Entre em
                contato com a administração.
              </p>
            )}
          </>
        )}
      </div>
      <div className="tw:space-y-2 tw:border-t tw:p-4">
        <Button
          className="tw:w-full"
          onClick={() => void confirm()}
          disabled={busy || !canReserve || !quote || !accepted || !document}
        >
          {busy
            ? 'Abrindo pagamento…'
            : reservation
              ? 'Tentar novamente'
              : 'Confirmar reserva'}
        </Button>
        <Button
          variant="ghost"
          className="tw:w-full"
          disabled={busy}
          onClick={onClose}
        >
          Voltar
        </Button>
      </div>
    </>
  )
}
