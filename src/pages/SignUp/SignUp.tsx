import { Card as UiCard } from "../../components/ui/card"
import { Input as UiInput } from "../../components/ui/input"
import { Button as UiButton } from "../../components/ui/button"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, Building2, Hash, Mail, MapPin, Phone, User } from "lucide-react"
import { BrandMark } from "../../components"
import { useRegisterUser } from "../../hooks/user/useRegisterUser"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { meetsPasswordPolicy } from "../../utils/passwordPolicy"
import { styles as uiStyles } from "./SignUp.styles"

type Step = 1 | 2 | 3 | 4

const DEFAULT_APARTMENT = "000"
const DEFAULT_BLOCK = "1"
const PASSWORD_POLICY_HINT = "Use 8+ caracteres com 1 letra maiúscula, 1 número e 1 caractere especial."

const SignUp = () => {
  const navigate = useNavigate()
  const { register, isLoading } = useRegisterUser()

  const [step, setStep] = useState<Step>(1)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [organizationName, setOrganizationName] = useState("")
  const [organizationSlug, setOrganizationSlug] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const normalizedOrganizationSlug = useMemo(() => normalizeOrganizationSlug(organizationSlug), [organizationSlug])

  const goToStepTwo = () => {
    setError(null)

    if (!organizationName.trim()) {
      setError("Informe o nome do condomínio.")
      return
    }

    if (!normalizedOrganizationSlug) {
      setError("Código do condomínio inválido. Use apenas letras e números.")
      return
    }

    setStep(2)
  }

  const goToStepThree = () => {
    setError(null)

    if (!name.trim() || !email.trim()) {
      setError("Preencha nome e e-mail do administrador.")
      return
    }

    if (!meetsPasswordPolicy(password)) {
      setError("Senha invalida. " + PASSWORD_POLICY_HINT)
      return
    }

    if (password !== confirmPassword) {
      setError("As senhas não conferem.")
      return
    }

    setStep(3)
  }

  const createOrganization = async () => {
    setError(null)

    if (!normalizedOrganizationSlug) {
      setError("Código do condomínio inválido. Revise e tente novamente.")
      return
    }

    try {
      await register({
        organizationSlug: normalizedOrganizationSlug,
        name,
        email,
        password,
        apartment: DEFAULT_APARTMENT,
        block: Number.parseInt(DEFAULT_BLOCK, 10),
      })

      setStep(4)
    } catch (err: unknown) {
      const code = typeof err === "object" && err && "code" in err ? String((err as { code?: unknown }).code || "") : ""
      if (code === "INVALID_CONDOMINIUM_CODE") {
        setError("Código do condomínio inválido.")
        return
      }
      setError("Não foi possível criar o condomínio. Tente novamente.")
    }
  }

  return (
    <div className={uiStyles("signup-page")}>
      <div className={uiStyles("signup-page-decoration signup-page-decoration-top")} aria-hidden="true" />
      <div className={uiStyles("signup-page-decoration signup-page-decoration-bottom")} aria-hidden="true" />
      <main className={uiStyles("signup-flow")}>
        <div className={uiStyles("signup-brand")}>
          <BrandMark compact className={uiStyles("signup-brand-mark")} />
        </div>

        {step === 1 && (
          <>
            <header className={uiStyles("signup-header")}>
              <h2>Cadastrar condomínio</h2>
              <p>Informe os dados do seu condomínio para criar uma nova organização.</p>
            </header>
            <div className={uiStyles("signup-progress")}>
              <span className={uiStyles("active")} />
              <span />
              <span />
            </div>
            <UiCard as="section" className={uiStyles("signup-card")}>
              <div className={uiStyles("signup-field")}>
                <label>Nome do condomínio</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <Building2 size={16} />
                  <UiInput
                    type="text"
                    placeholder="Ex: Residencial Flores"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                  />
                </div>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>Código do condomínio</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <Hash size={16} />
                  <UiInput
                    type="text"
                    placeholder="Ex: FLORES"
                    value={organizationSlug}
                    onChange={(e) => setOrganizationSlug(e.target.value)}
                  />
                </div>
                <small>Código único usado pelos moradores para acessar o sistema.</small>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>Endereço</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <MapPin size={16} />
                  <UiInput type="text" placeholder="Ex: Rua das Flores, 123" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>Telefone</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <Phone size={16} />
                  <UiInput type="text" placeholder="(00) 00000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              {error && <p className={uiStyles("signup-error")}>{error}</p>}
              <UiButton variant="ghost" type="button" className={uiStyles("signup-primary")} onClick={goToStepTwo}>
                Proximo <ArrowRight size={16} />
              </UiButton>
            </UiCard>
          </>
        )}

        {step === 2 && (
          <>
            <header className={uiStyles("signup-header")}>
              <h2>Administrador</h2>
              <p>Dados do primeiro administrador do condomínio.</p>
            </header>
            <div className={uiStyles("signup-progress")}>
              <span className={uiStyles("active")} />
              <span className={uiStyles("active")} />
              <span />
            </div>
            <UiCard as="section" className={uiStyles("signup-card")}>
              <div className={uiStyles("signup-field")}>
                <label>Nome completo</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <User size={16} />
                  <UiInput type="text" placeholder="Seu nome completo" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>E-mail</label>
                <div className={uiStyles("signup-input-wrap")}>
                  <Mail size={16} />
                  <UiInput type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div className={uiStyles("signup-inline")}>
                <div className={uiStyles("signup-field")}>
                  <label>Apartamento</label>
                  <UiInput type="text" value={DEFAULT_APARTMENT} readOnly disabled className={uiStyles("signup-input-disabled")} />
                </div>
                <div className={uiStyles("signup-field")}>
                  <label>Bloco</label>
                  <UiInput type="text" value={DEFAULT_BLOCK} readOnly disabled className={uiStyles("signup-input-disabled")} />
                </div>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>Senha</label>
                <div className={uiStyles("signup-input-wrap signup-password-wrap")}>
                  <UiInput
                    type={showPassword ? "text" : "password"}
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("signup-password-toggle")} onClick={() => setShowPassword((value) => !value)}>
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </UiButton>
                </div>
                <small>{PASSWORD_POLICY_HINT}</small>
              </div>
              <div className={uiStyles("signup-field")}>
                <label>Confirmar senha</label>
                <div className={uiStyles("signup-input-wrap signup-password-wrap")}>
                  <UiInput
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repita a senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("signup-password-toggle")} onClick={() => setShowConfirmPassword((value) => !value)}>
                    {showConfirmPassword ? "Ocultar" : "Mostrar"}
                  </UiButton>
                </div>
              </div>
              {error && <p className={uiStyles("signup-error")}>{error}</p>}
              <div className={uiStyles("signup-actions")}>
                <UiButton variant="ghost" type="button" className={uiStyles("signup-secondary")} onClick={() => setStep(1)}>
                  <ArrowLeft size={16} /> Voltar
                </UiButton>
                <UiButton variant="ghost" type="button" className={uiStyles("signup-primary")} onClick={goToStepThree}>
                  Proximo <ArrowRight size={16} />
                </UiButton>
              </div>
            </UiCard>
          </>
        )}

        {step === 3 && (
          <>
            <header className={uiStyles("signup-header")}>
              <h2>Revisao</h2>
              <p>Confirme os dados antes de finalizar o cadastro.</p>
            </header>
            <div className={uiStyles("signup-progress")}>
              <span className={uiStyles("active")} />
              <span className={uiStyles("active")} />
              <span className={uiStyles("active")} />
            </div>
            <UiCard as="section" className={uiStyles("signup-card")}>
              <div className={uiStyles("signup-review-group")}>
                <h3>Condomínio</h3>
                <dl>
                  <dt>Nome</dt>
                  <dd>{organizationName}</dd>
                  <dt>Codigo</dt>
                  <dd>{normalizedOrganizationSlug || "-"}</dd>
                  <dt>Endereço</dt>
                  <dd>{address || "-"}</dd>
                  <dt>Telefone</dt>
                  <dd>{phone || "-"}</dd>
                </dl>
              </div>
              <div className={uiStyles("signup-review-group")}>
                <h3>Administrador</h3>
                <dl>
                  <dt>Nome</dt>
                  <dd>{name}</dd>
                  <dt>E-mail</dt>
                  <dd>{email}</dd>
                  <dt>Apartamento</dt>
                  <dd>
                    {DEFAULT_APARTMENT}, Bloco {DEFAULT_BLOCK}
                  </dd>
                  <dt>Permissão</dt>
                  <dd>Administrador</dd>
                </dl>
              </div>
              {error && <p className={uiStyles("signup-error")}>{error}</p>}
              <div className={uiStyles("signup-actions")}>
                <UiButton variant="ghost" type="button" className={uiStyles("signup-secondary")} onClick={() => setStep(2)} disabled={isLoading}>
                  <ArrowLeft size={16} /> Voltar
                </UiButton>
                <UiButton variant="ghost" type="button" className={uiStyles("signup-primary")} onClick={createOrganization} disabled={isLoading}>
                  {isLoading ? "Criando..." : "Criar condomínio"}
                </UiButton>
              </div>
            </UiCard>
          </>
        )}

        {step === 4 && (
          <>
            <header className={uiStyles("signup-header")}>
              <h2>Condomínio criado</h2>
              <p>Seu condomínio foi cadastrado com sucesso.</p>
            </header>
            <UiCard as="section" className={uiStyles("signup-card signup-success-card")}>
              <div className={uiStyles("signup-success-icon")}>✓</div>
              <h3>{organizationName}</h3>
              <p>
                Seu condomínio foi criado com o código <b>{normalizedOrganizationSlug}</b>.
              </p>
              <p>
                Faça login com o código <b>{normalizedOrganizationSlug}</b>, apto <b>{DEFAULT_APARTMENT}</b>, bloco <b>{DEFAULT_BLOCK}</b> e a senha que você cadastrou.
              </p>
              <UiButton variant="ghost" type="button" className={uiStyles("signup-primary")} onClick={() => navigate("/login")}>
                Ir para o login
              </UiButton>
            </UiCard>
          </>
        )}

        {step !== 4 && (
          <p className={uiStyles("signup-link-login")}>
            <UiButton variant="ghost" type="button" onClick={() => navigate("/login")}>
              <ArrowLeft size={14} /> Já tenho uma conta
            </UiButton>
          </p>
        )}
        <p className={uiStyles("signup-caption")}>Sistema de Gestão Condominial</p>
      </main>
    </div>
  )
}

export default SignUp
