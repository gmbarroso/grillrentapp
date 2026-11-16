import { Card as UiCard } from "../../components/ui/card"
import { Badge as UiBadge } from "../../components/ui/badge"
import { Input as UiInput } from "../../components/ui/input"
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../../components"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"
import { extractApiErrorMessage, fetchWithAuthHandling, getApiBaseUrl, handleApiError } from "../../utils/api"
import { styles as uiStyles } from "../OnboardingEmail/OnboardingFlow.styles"

const API_BASE_URL = getApiBaseUrl()

export default function OnboardingVerifyEmail() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { refreshProfile } = useAuth()
  const [token, setToken] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const verifyEmail = async (event: FormEvent) => {
    event.preventDefault()
    try {
      setIsSubmitting(true)
      const response = await fetchWithAuthHandling(`${API_BASE_URL}/users/onboarding/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim() }),
      })

      if (!response.ok) {
        const message = await extractApiErrorMessage(response, `Falha ao verificar o e-mail de primeiro acesso (${response.status})`)
        throw new Error(message)
      }

      await refreshProfile()
      showToast("E-mail verificado. Próximo passo: alterar sua senha temporária.", "success")
      navigate("/onboarding/change-password")
    } catch (error) {
      console.error(handleApiError(error, "/users/onboarding/verify"))
      showToast(error instanceof Error ? error.message : "Falha na verificação de e-mail. Confira o código e tente novamente.", "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={uiStyles("onboarding-page")}>
      <UiCard as="section" className={uiStyles("onboarding-card")}>
        <UiBadge variant="outline" className={uiStyles("onboarding-chip")}>Passo 2</UiBadge>
        <h1>Verifique seu e-mail</h1>
        <p>Cole o código de verificação que você recebeu.</p>

        <form className={uiStyles("onboarding-form")} onSubmit={verifyEmail}>
          <label htmlFor="onboarding-email-token">
            Código de verificação
            <UiInput
              id="onboarding-email-token"
              type="text"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Cole o código"
              required
            />
          </label>

          <div className={uiStyles("onboarding-actions")}>
            <Button type="button" variant="secondary" onClick={() => navigate("/onboarding/email")} disabled={isSubmitting}>
              Voltar
            </Button>
            <Button type="submit" disabled={isSubmitting} isLoading={isSubmitting} loadingText="Verificando...">
              Verificar
            </Button>
          </div>
        </form>
      </UiCard>
    </div>
  )
}
