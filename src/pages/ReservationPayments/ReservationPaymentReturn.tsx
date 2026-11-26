import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  reservationReturnDestination,
  reservationRequest,
  type PaidReservation,
} from '../../utils/reservationPayments'
export default function ReservationPaymentReturn() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const id = params.get('reservation') || ''
  const canceled = params.get('canceled') === '1'
  const [error, setError] = useState('')
  useEffect(() => {
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) {
      setError('Não foi possível identificar a reserva. Confira seu histórico.')
      return
    }
    let active = true
    const verify = async () => {
      try {
        const row = await reservationRequest<PaidReservation>(
          `reservations/${id}/sync`,
          {},
        )
        if (!active) return
        navigate(reservationReturnDestination(row, canceled), { replace: true })
      } catch {
        if (active)
          navigate(
            `/reservation-payments?reservation=${id}&payment=unverified`,
            { replace: true },
          )
      }
    }
    void verify()
    return () => {
      active = false
    }
  }, [id, canceled, navigate])
  return (
    <div className="tw:space-y-4 tw:p-5">
      <p role={error ? 'alert' : 'status'}>
        {error || 'Consultando a confirmação do pagamento…'}
      </p>
      <Link to="/reservation-payments" className="tw:text-primary tw:underline">
        Ver histórico de reservas com pagamento
      </Link>
    </div>
  )
}
