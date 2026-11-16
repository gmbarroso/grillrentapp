import { Input as UiInput } from "../../components/ui/input"
import { Button as UiButton } from "../../components/ui/button"
import { useState, type FormEvent } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"
import { AuthCard, BrandMark, Button } from "../../components"
import { useToast } from "../../context/ToastContext"
import { useForgotPassword } from "../../hooks/user/useForgotPassword"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { readStoredOrganizationSlug } from "../../utils/organization-session"
import { meetsPasswordPolicy, PASSWORD_POLICY_MESSAGE } from "../../utils/passwordPolicy"
import { styles as uiStyles } from "./ForgotPassword.styles"

export default function ForgotPasswordReset() {
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()
  const { confirmReset, isLoading } = useForgotPassword()
  const state = location.state as { organizationSlug?: string } | null

  const [organizationSlug, setOrganizationSlug] = useState(state?.organizationSlug || readStoredOrganizationSlug())
  const [token, setToken] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const normalizedOrganizationSlug = normalizeOrganizationSlug(organizationSlug)
    if (!normalizedOrganizationSlug) {
      showToast("Código do condomínio inválido.", "error")
      return
    }
    if (newPassword !== confirmPassword) {
      showToast("As senhas não conferem.", "error")
      return
    }
    if (!meetsPasswordPolicy(newPassword)) {
      showToast(PASSWORD_POLICY_MESSAGE, "error")
      return
    }
    try {
      await confirmReset({
        organizationSlug: normalizedOrganizationSlug,
        token: token.trim(),
        newPassword,
      })
      showToast("Senha redefinida com sucesso. Faça login para continuar.", "success")
      navigate("/login")
    } catch {
      showToast("Token inválido ou expirado.", "error")
    }
  }

  return (
    <div className={uiStyles("forgot-password-page")}>
      <div className={uiStyles("forgot-password-inner")}>
        <div className={uiStyles("forgot-password-brand-wrap")}>
          <BrandMark />
        </div>

        <AuthCard title="Redefinir senha" subtitle="Informe o código de redefinição e sua nova senha">
          <form className={uiStyles("forgot-password-form")} onSubmit={submit} autoComplete="on">
            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="organizationSlug">Código do condomínio</label>
              <UiInput
                id="organizationSlug"
                type="text"
                name="organizationSlug"
                className={uiStyles("forgot-password-input-slug")}
                autoComplete="off"
                placeholder="# Código do condomínio"
                value={organizationSlug}
                onChange={(event) => setOrganizationSlug(event.target.value)}
                required
              />
            </div>

            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="reset-token">Código de redefinição</label>
              <UiInput
                id="reset-token"
                type="text"
                name="resetToken"
                autoComplete="one-time-code"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                required
              />
            </div>

            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="new-password">Nova senha</label>
              <small className={uiStyles("forgot-password-rule")}>{PASSWORD_POLICY_MESSAGE}</small>
              <div className={uiStyles("forgot-password-input-wrap")}>
                <UiInput
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  name="newPassword"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  maxLength={100}
                  required
                />
                <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("forgot-password-toggle")} onClick={() => setShowNewPassword((value) => !value)}>
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </UiButton>
              </div>
            </div>

            <div className={uiStyles("forgot-password-field")}>
              <label htmlFor="confirm-password">Confirmar nova senha</label>
              <small className={uiStyles("forgot-password-rule")}>Deve ser igual à nova senha.</small>
              <div className={uiStyles("forgot-password-input-wrap")}>
                <UiInput
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  maxLength={100}
                  required
                />
                <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("forgot-password-toggle")} onClick={() => setShowConfirmPassword((value) => !value)}>
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </UiButton>
              </div>
            </div>

            <Button type="submit" variant="primary" fullWidth isLoading={isLoading} loadingText="Validando...">
              Redefinir senha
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
