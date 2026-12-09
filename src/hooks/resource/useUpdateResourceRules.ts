import { useCallback, useState } from "react"
import { useAuthenticatedFetch } from "../useAuthenticatedFetch"
import { extractApiErrorMessage, getApiBaseUrl } from "../../utils/api"

const API_BASE_URL = getApiBaseUrl()

export interface ResourceRulesPayload {
  requiresGuestList: boolean
  bookingFeeCents: number
}

export function useUpdateResourceRules() {
  const authenticatedFetch = useAuthenticatedFetch()
  const [isSaving, setIsSaving] = useState(false)

  const updateRules = useCallback(
    async (resourceId: string, payload: ResourceRulesPayload) => {
      setIsSaving(true)
      try {
        const response = await authenticatedFetch(`${API_BASE_URL}/resources/${encodeURIComponent(resourceId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Não foi possível salvar as regras."))
      } finally {
        setIsSaving(false)
      }
    },
    [authenticatedFetch],
  )

  return { updateRules, isSaving }
}
