import { useState } from 'react'
import {
  extractApiErrorMessage,
  fetchWithAuthHandling,
  getApiBaseUrl,
} from '../../utils/api'

export function useDeleteResource() {
  const [isLoading, setIsLoading] = useState(false)
  const deleteResource = async (id: string) => {
    setIsLoading(true)
    try {
      const response = await fetchWithAuthHandling(
        `${getApiBaseUrl()}/resources/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      )
      if (!response.ok)
        throw new Error(
          await extractApiErrorMessage(
            response,
            'Não foi possível excluir o recurso.',
          ),
        )
    } finally {
      setIsLoading(false)
    }
  }
  return { deleteResource, isLoading }
}
