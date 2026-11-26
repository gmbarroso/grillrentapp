import useSWR from 'swr'
import { useAuth } from '../../context/AuthContext'
import {
  reservationRequest,
  type PaidReservation,
} from '../../utils/reservationPayments'
export function usePaidReservations(enabled: boolean) {
  const { user } = useAuth()
  const result = useSWR<{ data: PaidReservation[] }>(
    enabled && user?.id ? ['paid-reservations', user.id] : null,
    () => reservationRequest('reservations?mine=true'),
    { refreshInterval: 10000 },
  )
  return { ...result, reservations: result.data?.data || [] }
}
