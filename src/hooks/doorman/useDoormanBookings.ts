import { useCallback } from "react"
import { useFetch } from "../useFetch"
import { useAuthenticatedFetch } from "../useAuthenticatedFetch"
import type { Booking } from "../../types"
import { extractApiErrorMessage, getApiBaseUrl } from "../../utils/api"
import { formatBookingDateKey } from "../../utils/booking-datetime"

const API_BASE_URL = getApiBaseUrl()

export function useDoormanBookings(enabled: boolean) {
  const authenticatedFetch = useAuthenticatedFetch()
  const dateKey = formatBookingDateKey(new Date())

  const fetcher = useCallback(
    async (url: string) => {
      const response = await authenticatedFetch(url)
      if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível carregar as reservas de hoje."))
      return (await response.json()) as { data: Booking[] }
    },
    [authenticatedFetch],
  )

  const { data, isLoading, isError, mutate } = useFetch<{ data: Booking[] }>(
    enabled ? `${API_BASE_URL}/doorman/bookings?date=${dateKey}` : null,
    { fetcher, refreshInterval: 30_000, revalidateOnFocus: true },
  )

  return { bookings: data?.data ?? [], dateKey, isLoading: isLoading && !data, isError, refresh: mutate }
}
