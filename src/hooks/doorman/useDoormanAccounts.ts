import { useCallback } from "react"
import { useFetch } from "../useFetch"
import { useAuthenticatedFetch } from "../useAuthenticatedFetch"
import type { DoormanAccount } from "../../types"
import { extractApiErrorMessage, getApiBaseUrl } from "../../utils/api"

const DOORMEN_ENDPOINT = `${getApiBaseUrl()}/doormen`

export interface CreateDoormanPayload {
  name: string
  username: string
  password: string
}

export function useDoormanAccounts() {
  const authenticatedFetch = useAuthenticatedFetch()

  const fetcher = useCallback(
    async (url: string) => {
      const response = await authenticatedFetch(url)
      if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível carregar os porteiros."))
      return (await response.json()) as { data: DoormanAccount[] }
    },
    [authenticatedFetch],
  )

  const { data, isLoading, mutate } = useFetch<{ data: DoormanAccount[] }>(DOORMEN_ENDPOINT, { fetcher })

  const createDoorman = useCallback(
    async (payload: CreateDoormanPayload) => {
      const response = await authenticatedFetch(DOORMEN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível criar o acesso."))
      await mutate()
    },
    [authenticatedFetch, mutate],
  )

  const removeDoorman = useCallback(
    async (id: string) => {
      const response = await authenticatedFetch(`${DOORMEN_ENDPOINT}/${encodeURIComponent(id)}`, { method: "DELETE" })
      if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível remover o acesso."))
      await mutate()
    },
    [authenticatedFetch, mutate],
  )

  return { doormen: data?.data ?? [], isLoading: isLoading && !data, createDoorman, removeDoorman }
}
