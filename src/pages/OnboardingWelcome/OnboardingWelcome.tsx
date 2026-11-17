import { Card as UiCard } from "../../components/ui/card"
import { Badge as UiBadge } from "../../components/ui/badge"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../../components"
import { useAuth } from "../../context/AuthContext"
import { styles as uiStyles } from "../OnboardingEmail/OnboardingFlow.styles"

const getWelcomeSeenKey = (userId?: string) => `onboarding_welcome_seen:${userId || "anonymous"}`

const resolveNextRoute = (flags: {
  mustProvideEmail: boolean
  mustVerifyEmail: boolean
  mustChangePassword: boolean
}) => {
  if (flags.mustProvideEmail) return "/onboarding/email"
  if (flags.mustVerifyEmail) return "/onboarding/verify-email"
  if (flags.mustChangePassword) return "/onboarding/change-password"
  return "/dashboard"
}

export default function OnboardingWelcome() {
  const navigate = useNavigate()
  const { onboarding, user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleContinue = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(getWelcomeSeenKey(user?.id), "true")
    }
    setIsSubmitting(true)
    navigate(resolveNextRoute(onboarding))
  }

  return (
    <div className={uiStyles("onboarding-page")}>
      <UiCard as="section" className={uiStyles("onboarding-card")}>
        <UiBadge variant="outline" className={uiStyles("onboarding-chip")}>Bem-vindo</UiBadge>
        <h1>
          Bem-vindo ao <span className={uiStyles("onboarding-brand-seu")}>Seu.</span><span className={uiStyles("onboarding-brand-ze")}>Zé</span>
        </h1>
        <p>
          Este é seu primeiro acesso. Antes de continuar, você precisa concluir algumas etapas de configuração inicial.
        </p>
        <ul className={uiStyles("onboarding-rules")}>
          <li>Primeiro, confirme seu e-mail de contato e faça a verificação.</li>
          <li>Depois, defina sua senha pessoal para substituir a temporária.</li>
        </ul>

        <div className={uiStyles("onboarding-actions")}>
          <Button type="button" onClick={handleContinue} isLoading={isSubmitting} loadingText="Continuando...">
            Confirmar e continuar
          </Button>
        </div>
      </UiCard>
    </div>
  )
}
