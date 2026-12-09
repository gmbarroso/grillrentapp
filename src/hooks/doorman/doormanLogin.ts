import { extractApiErrorMessage, fetchWithAuthHandling, getApiBaseUrl } from "../../utils/api"

const API_BASE_URL = getApiBaseUrl()

export interface DoormanLoginPayload {
  organizationSlug: string
  username: string
  password: string
}

export async function requestDoormanLogin(payload: DoormanLoginPayload): Promise<{ access_token?: string }> {
  const response = await fetchWithAuthHandling(`${API_BASE_URL}/doorman/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(await extractApiErrorMessage(response, "Usuário ou senha inválidos."))
  return (await response.json()) as { access_token?: string }
}
