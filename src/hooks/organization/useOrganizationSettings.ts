import { useCallback } from 'react'
import useSWR from 'swr'
import { useAuth } from '../../context/AuthContext'
import {
  fetchWithAuthHandling,
  extractApiErrorMessage,
  getApiBaseUrl,
  handleApiError,
  logApiRequest,
  logApiResponse,
} from '../../utils/api'
import type {
  OrganizationSettings,
  UpdateOrganizationSettingsPayload,
} from '../../types'
import { normalizeProfileApiError } from '../../utils/auth-profile-bootstrap'

const API_BASE_URL = getApiBaseUrl()
const ORGANIZATION_ENDPOINT = `${API_BASE_URL}/organizations/current`

const normalizeNullable = (
  value?: string | null,
): string | null | undefined => {
  if (value === undefined) return undefined
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function useOrganizationSettings() {
  const { user } = useAuth()
  const fetcher = useCallback(
    async (endpoint: string): Promise<OrganizationSettings> => {
      logApiRequest('GET', endpoint)

      try {
        const response = await fetchWithAuthHandling(endpoint)
        if (!response.ok) {
          if (response.status === 401) throw await normalizeProfileApiError(response)
          const message = await extractApiErrorMessage(
            response,
            `Não foi possível carregar as configurações do condomínio: ${response.status}`,
          )
          throw new Error(message)
        }

        const payload = (await response.json()) as OrganizationSettings
        logApiResponse(endpoint, response.status, payload)
        return payload
      } catch (error) {
        throw handleApiError(error, endpoint)
      }
    },
    [],
  )

  const {
    data,
    error: isError,
    isLoading,
    mutate,
  } = useSWR<OrganizationSettings>(
    user?.id ? [ORGANIZATION_ENDPOINT, user.id] : null,
    () => fetcher(ORGANIZATION_ENDPOINT),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      refreshInterval: 15000,
      focusThrottleInterval: 1000,
    },
  )

  const updateOrganization = useCallback(
    async (payload: UpdateOrganizationSettingsPayload) => {
      const normalizedPayload: UpdateOrganizationSettingsPayload = {
        ...payload,
        name: payload.name?.trim(),
        address: normalizeNullable(payload.address),
        email: normalizeNullable(payload.email),
        phone: normalizeNullable(payload.phone),
        businessHours: normalizeNullable(payload.businessHours),
        timezone: payload.timezone?.trim(),
        openingTime: normalizeNullable(payload.openingTime),
        closingTime: normalizeNullable(payload.closingTime),
        logoUrl: normalizeNullable(payload.logoUrl),
      }

      logApiRequest('PUT', ORGANIZATION_ENDPOINT, normalizedPayload)

      try {
        const response = await fetchWithAuthHandling(ORGANIZATION_ENDPOINT, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(normalizedPayload),
        })

        if (!response.ok) {
          const message = await extractApiErrorMessage(
            response,
            `Não foi possível atualizar as configurações do condomínio: ${response.status}`,
          )
          throw new Error(message)
        }

        const updated = (await response.json()) as OrganizationSettings
        logApiResponse(ORGANIZATION_ENDPOINT, response.status, updated)
        await mutate(updated, false)
        return updated
      } catch (error) {
        throw handleApiError(error, ORGANIZATION_ENDPOINT)
      }
    },
    [mutate],
  )

  return {
    organization: data,
    isLoading,
    isError,
    updateOrganization,
    mutate,
  }
}
