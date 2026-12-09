import { useCallback } from "react"
import { useFetch } from "../useFetch"
import { useAuthenticatedFetch } from "../useAuthenticatedFetch"
import type { Booking, Guest } from "../../types"
import { extractApiErrorMessage, getApiBaseUrl } from "../../utils/api"
import type { GuestInput } from "../../utils/guestCsv"

const API_BASE_URL = getApiBaseUrl()

interface GuestListResponse {
  data: Guest[]
  booking?: Booking
}

interface AddGuestsResponse extends GuestListResponse {
  added: number
  duplicates: number
}

export function useGuestList(bookingId: string | null, options?: { refreshInterval?: number }) {
  const authenticatedFetch = useAuthenticatedFetch()
  const baseUrl = bookingId ? `${API_BASE_URL}/bookings/${encodeURIComponent(bookingId)}/guests` : null

  const request = useCallback(
    async <T,>(url: string, init: RequestInit, fallbackMessage: string): Promise<T> => {
      const response = await authenticatedFetch(url, {
        ...init,
        headers: init.body ? { "Content-Type": "application/json", ...init.headers } : init.headers,
      })
      if (!response.ok) throw new Error(await extractApiErrorMessage(response, fallbackMessage))
      return (await response.json()) as T
    },
    [authenticatedFetch],
  )

  const fetcher = useCallback(
    (url: string) => request<GuestListResponse>(url, {}, "Não foi possível carregar a lista de convidados."),
    [request],
  )

  const { data, isLoading, isError, mutate } = useFetch<GuestListResponse>(baseUrl, {
    fetcher,
    refreshInterval: options?.refreshInterval,
    dedupingInterval: 0,
  })

  const addGuests = useCallback(
    async (guests: GuestInput[]) => {
      if (!baseUrl) throw new Error("Reserva não encontrada.")
      const result = await request<AddGuestsResponse>(baseUrl, { method: "POST", body: JSON.stringify({ guests }) }, "Não foi possível adicionar os convidados.")
      await mutate({ data: result.data, booking: result.booking }, { revalidate: false })
      return result
    },
    [baseUrl, mutate, request],
  )

  const removeGuest = useCallback(
    async (guestId: string) => {
      if (!baseUrl) throw new Error("Reserva não encontrada.")
      const result = await request<GuestListResponse>(`${baseUrl}/${encodeURIComponent(guestId)}`, { method: "DELETE" }, "Não foi possível remover o convidado.")
      await mutate(result, { revalidate: false })
      return result
    },
    [baseUrl, mutate, request],
  )

  const setArrival = useCallback(
    async (guestId: string, arrived: boolean) => {
      if (!baseUrl) throw new Error("Reserva não encontrada.")
      const optimisticArrivedAt = arrived ? new Date().toISOString() : null
      await mutate(
        async (current) => {
          const updated = await request<Guest>(`${baseUrl}/${encodeURIComponent(guestId)}/check-in`, { method: arrived ? "POST" : "DELETE" }, "Não foi possível registrar a chegada.")
          return current ? { ...current, data: current.data.map((guest) => (guest.id === guestId ? updated : guest)) } : current
        },
        {
          optimisticData: (current) =>
            current
              ? { ...current, data: current.data.map((guest) => (guest.id === guestId ? { ...guest, arrivedAt: optimisticArrivedAt } : guest)) }
              : { data: [] },
          rollbackOnError: true,
          revalidate: false,
        },
      )
    },
    [baseUrl, mutate, request],
  )

  return {
    guests: data?.data ?? [],
    booking: data?.booking,
    isLoading: isLoading && !data,
    isError,
    refresh: mutate,
    addGuests,
    removeGuest,
    setArrival,
  }
}
