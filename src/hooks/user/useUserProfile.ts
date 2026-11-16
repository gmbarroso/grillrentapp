import { useFetch } from "../useFetch"
import type { UserResponse } from "../../types"
import { getApiBaseUrl, logApiRequest, logApiResponse, handleApiError, fetchWithAuthHandling } from "../../utils/api"
import { normalizeProfileApiError } from "../../utils/auth-profile-bootstrap"

const API_BASE_URL = getApiBaseUrl()

export function useUserProfile(token?: string | null) {
  const fetcher = (url: string): Promise<UserResponse> => {
    logApiRequest("GET", url)
    return fetchWithAuthHandling(url)
      .then((res) => {
        if (!res.ok) {
          return normalizeProfileApiError(res).then((error) => {
            throw error
          })
        }
        const data = res.json()
        logApiResponse(url, res.status)
        return data
      })
      .catch((err) => {
        const apiError = handleApiError(err, url)
        throw apiError
      })
  }

  const { data, isError, isLoading, mutate } = useFetch<UserResponse>(token ? `${API_BASE_URL}/users/profile` : null, {
    fetcher,
  })

  const fetchProfile = async (options?: { bearerToken?: string }): Promise<UserResponse> => {
    try {
      const endpoint = "/users/profile"
      logApiRequest("GET", `${API_BASE_URL}${endpoint}`)
      const headers = options?.bearerToken ? { Authorization: `Bearer ${options.bearerToken}` } : undefined

      const response = await mutate(() =>
        fetchWithAuthHandling(`${API_BASE_URL}${endpoint}`, { headers })
          .then((res) => {
            logApiResponse(endpoint, res.status)
            if (!res.ok) {
              return normalizeProfileApiError(res).then((error) => {
                throw error
              })
            }
            return res.json()
          })
          .catch((err) => {
            throw handleApiError(err, endpoint)
          }),
      )
      if (!response) {
        throw new Error("Não foi possível carregar o perfil")
      }
      return response
    } catch (err) {
      throw handleApiError(err, "/users/profile")
    }
  }

  return {
    data,
    error: isError,
    isLoading,
    fetchProfile,
  }
}
