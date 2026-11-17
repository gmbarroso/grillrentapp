import useSWR from 'swr'
import { getApiBaseUrl } from '../../utils/api'
import { PLANS, type Plan } from '../../pages/SignUp/signupData'
export interface PlanCatalog {
  version: string
  enabled: boolean
  trialDays: number
  plans: Plan[]
}
export function usePlanCatalog() {
  const { data, error, isLoading, mutate } = useSWR<PlanCatalog>(
    `${getApiBaseUrl()}/onboarding/plans`,
    async (url: string) => {
      const response = await fetch(url, {
        credentials: 'include',
        cache: 'no-store',
      })
      if (!response.ok)
        throw new Error('Não foi possível carregar os planos. Tente novamente.')
      return response.json()
    },
    { shouldRetryOnError: false, revalidateOnFocus: false },
  )
  return {
    plans: data?.plans ?? PLANS,
    version: data?.version,
    enabled: data?.enabled === true,
    error,
    isLoading,
    reload: mutate,
  }
}
