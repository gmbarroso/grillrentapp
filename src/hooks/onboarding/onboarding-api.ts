import { fetchWithAuthHandling, getApiBaseUrl } from '../../utils/api'
export type OnboardingError = Error & { code?: string }
export async function onboardingRequest<T>(
  path: string,
  body: unknown,
  key?: string,
  authenticated = false,
): Promise<T> {
  const request = authenticated ? fetchWithAuthHandling : fetch
  const response = await request(`${getApiBaseUrl()}/onboarding/${path}`, {
    method: 'POST',
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'Idempotency-Key': key } : {}),
    },
    body: JSON.stringify(body),
  })
  const payload = await response.json()
  if (!response.ok) {
    const error: OnboardingError = new Error(
      payload.message || 'Não foi possível concluir a operação.',
    )
    error.code = payload.code
    throw error
  }
  return payload
}
