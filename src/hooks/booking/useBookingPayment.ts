import { useCallback, useState } from "react"
import { useAuthenticatedFetch } from "../useAuthenticatedFetch"
import { extractApiErrorMessage, getApiBaseUrl } from "../../utils/api"

const API_BASE_URL = getApiBaseUrl()

interface StartPaymentResponse {
  status: "processing" | "paid"
  checkoutUrl?: string
}

/**
 * Starts the booking fee payment. The backend answers with a hosted checkout URL (Stripe)
 * or `processing`; the booking only becomes confirmed after the payment webhook lands.
 */
export function useBookingPayment() {
  const authenticatedFetch = useAuthenticatedFetch()
  const [isStarting, setIsStarting] = useState(false)

  const startPayment = useCallback(
    async (bookingId: string): Promise<StartPaymentResponse> => {
      setIsStarting(true)
      try {
        const response = await authenticatedFetch(`${API_BASE_URL}/bookings/${encodeURIComponent(bookingId)}/payment`, { method: "POST" })
        if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível iniciar o pagamento."))
        const result = (await response.json()) as StartPaymentResponse
        if (result.checkoutUrl) {
          if (window.self !== window.top) window.open(result.checkoutUrl, "_blank", "noopener,noreferrer")
          else window.location.assign(result.checkoutUrl)
        }
        return result
      } finally {
        setIsStarting(false)
      }
    },
    [authenticatedFetch],
  )

  return { startPayment, isStarting }
}
