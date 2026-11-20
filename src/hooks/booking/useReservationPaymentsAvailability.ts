import { useEffect, useState } from "react"
import { useAuth } from "../../context/AuthContext"
import { reservationRequest } from "../../utils/reservationPayments"
export function useReservationPaymentsAvailability() {
  const { user } = useAuth()
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    let current = true
    setAvailable(false)
    if (user)
      void reservationRequest<{
        enabled: boolean
        configured: boolean
        historyAvailable: boolean
      }>("catalog")
        .then((result) => {
          if (current)
            setAvailable(
              (result.enabled && result.configured) || result.historyAvailable,
            )
        })
        .catch(() => {})
    return () => {
      current = false
    }
  }, [user?.id])
  return available
}
