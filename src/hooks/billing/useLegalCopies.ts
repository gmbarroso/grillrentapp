import useSWR from 'swr'
import { useAuth } from '../../context/AuthContext'
import { fetchWithAuthHandling, getApiBaseUrl } from '../../utils/api'
import type { LegalDocument } from '../../utils/reservationPayments'
export interface LegalCopy {
  id: string
  userId?: string
  purpose: string
  document: LegalDocument
  acceptedAt: string
}
export function useLegalCopies() {
  const { user } = useAuth()
  const result = useSWR<{ copies: LegalCopy[] }>(
    user?.id ? ['legal/copies', user.id] : null,
    async () => {
      const response = await fetchWithAuthHandling(
        `${getApiBaseUrl()}/legal/copies`,
        { cache: 'no-store' },
      )
      if (!response.ok)
        throw new Error('Não foi possível consultar o registro dos termos.')
      return response.json()
    },
  )
  return { ...result, copies: result.data?.copies || [] }
}
