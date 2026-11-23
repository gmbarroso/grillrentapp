import useSWR from 'swr'
import { useAuth } from '../../context/AuthContext'
import {
  reservationRequest,
  type LegalDocument,
  type ResourcePaymentPolicy,
} from '../../utils/reservationPayments'
export interface ReservationPaymentCatalog {
  enabled: boolean
  configured: boolean
  historyAvailable: boolean
  timeZone: string
  document: LegalDocument | null
  policies: ResourcePaymentPolicy[]
}
export function useReservationPaymentCatalog() {
  const { user } = useAuth()
  return useSWR<ReservationPaymentCatalog>(
    user?.id ? ['reservation-payment-catalog', user.id] : null,
    () => reservationRequest('catalog'),
    { refreshInterval: 30000 },
  )
}
