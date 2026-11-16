import { Input as UiInput } from "../../components/ui/input"
import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { AuthCard, BrandMark, Button } from "../../components"
import { useToast } from "../../context/ToastContext"
import { useForgotPassword } from "../../hooks/user/useForgotPassword"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { readStoredOrganizationSlug } from "../../utils/organization-session"
import { styles as uiStyles } from "./ForgotPassword.styles"

export default function ForgotPasswordRequest() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { requestReset, isLoading } = useForgotPassword()
  const [organizationSlug, setOrganizationSlug] = useState(readStoredOrganizationSlug())
  const [email, setEmail] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const normalizedOrganizationSlug = normalizeOrganizationSlug(organizationSlug)
    if (!normalizedOrganizationSlug) {
      showToast("Código do condomínio inválido.", "error")
      return
    }
    try {
      await requestReset({
        organizationSlug: normalizedOrganizationSlug,
        email: email.trim().toLowerCase(),
      })
      showToast("Se a conta existir, as instruções de redefinição foram enviadas.", "success")
      navigate("/reset-password", {
        state: {
          organizationSlug: normalizedOrganizationSlug,
        },
      })
    } catch {
      showToast("Não foi possível iniciar a redefinição de senha.", "error")
    }
  }

  return (
    <div className={uiStyles("forgot-password-page")}>
      <div className={uiStyles("forgot-password-inner")}>
        <div className={uiStyles("forgot-password-brand-wrap")}>
          <BrandMark />
        </div>

        <AuthCard title="Esqueci minha senha" subtitle="Solicite um código de redefinição por e-mail">
          <form className={uiStyles("forgot-password-form")} onSubmit={submit} autoComplete="on">
            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="organizationSlug">Código do condomínio</label>
              <UiInput
                id="organizationSlug"
                name="organizationSlug"
                className={uiStyles("forgot-password-input-slug")}
                type="text"
                autoComplete="off"
                placeholder="# Código do condomínio"
                value={organizationSlug}
                onChange={(event) => setOrganizationSlug(event.target.value)}
                required
              />
            </div>

            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="forgot-email">E-mail</label>
              <UiInput
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <Button type="submit" variant="primary" fullWidth isLoading={isLoading} loadingText="Solicitando...">
              Solicitar redefinição
            </Button>
            <Button type="button" variant="secondary" fullWidth onClick={() => navigate("/login")} disabled={isLoading}>
              Voltar ao login
            </Button>
          </form>
        </AuthCard>
      </div>
    </div>
  )
}
