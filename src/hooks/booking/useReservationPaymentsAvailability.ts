import { useReservationPaymentCatalog } from './useReservationPaymentCatalog'
export function useReservationPaymentsAvailability() {
  const { data } = useReservationPaymentCatalog()
  return !!data && ((data.enabled && data.configured) || data.historyAvailable)
}
