import type React from "react"
import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, Loader2, LockKeyhole } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { useRegisterUser } from "../../hooks/user/useRegisterUser"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { meetsPasswordPolicy } from "../../utils/passwordPolicy"
import { AccessPreview } from "./AccessPreview"
import { PlanStep } from "./PlanStep"
import { SignUpAside } from "./SignUpAside"
import { Field, FormError, ReviewRow, ReviewSection, StepHeading } from "./SignUpFields"
import {
  PASSWORD_POLICY_HINT,
  PLANS,
  STEPS,
  TRIAL_DAYS,
  UNIT_COUNT_ERROR,
  describePlanPrice,
  getSignupPlanSelection,
  type BillingCycle,
  formatUnitCount,
  isPlanSelectable,
  parseUnitCount,
  type Step,
} from "./signupData"

const DEFAULT_APARTMENT = "000"
const DEFAULT_BLOCK = 1
const FIELD_CLASS = "tw:h-12 tw:text-base"

const SignUp = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [initialSelection] = useState(() => getSignupPlanSelection(location.search))
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialSelection.billingCycle)
  const { register, isLoading } = useRegisterUser()
  const [step, setStep] = useState<Step>(1)
  const [error, setError] = useState<string | null>(null)
  const [organizationName, setOrganizationName] = useState("")
  const [organizationSlug, setOrganizationSlug] = useState("")
  const [isSlugEdited, setIsSlugEdited] = useState(false)
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [unitCountInput, setUnitCountInput] = useState(initialSelection.unitCount !== null ? String(initialSelection.unitCount) : "")
  const [unitCount, setUnitCount] = useState<number | null>(initialSelection.unitCount)
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(initialSelection.planId)
  const [planNotice, setPlanNotice] = useState<string | null>(null)

  const effectiveSlugInput = isSlugEdited ? organizationSlug : organizationName
  const organizationCode = normalizeOrganizationSlug(effectiveSlugInput)
  const currentPlan = PLANS.find((plan) => plan.id === selectedPlanId) ?? null

  const applyUnitCount = (count: number) => {
    setUnitCount(count)
    setUnitCountInput(String(count))
    if (currentPlan && !isPlanSelectable(currentPlan, count)) {
      setSelectedPlanId(null)
      setPlanNotice(`O plano ${currentPlan.name} de ${describePlanPrice(currentPlan, billingCycle)} não se aplica a ${formatUnitCount(count)}. Escolha um plano novamente.`)
    }
  }

  const selectPlan = (planId: string) => {
    setSelectedPlanId(planId)
    setPlanNotice(null)
    setError(null)
  }

  const goTo = (target: Step) => {
    setError(null)
    setStep(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const submitStep = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (step === 1) {
      if (!organizationName.trim()) return setError("Informe o nome do condomínio.")
      if (!organizationCode) return setError("Use um código de acesso com letras ou números.")
      const parsedUnitCount = parseUnitCount(unitCountInput)
      if (parsedUnitCount === null) return setError(UNIT_COUNT_ERROR)
      applyUnitCount(parsedUnitCount)
      return goTo(2)
    }
    if (step === 2) {
      if (!currentPlan || unitCount === null || !isPlanSelectable(currentPlan, unitCount)) return setError("Escolha um plano para continuar.")
      return goTo(3)
    }
    if (step === 3) {
      if (!name.trim() || !email.trim()) return setError("Preencha seu nome e e-mail.")
      if (!meetsPasswordPolicy(password)) return setError(PASSWORD_POLICY_HINT)
      if (password !== confirmPassword) return setError("As senhas não conferem.")
      return goTo(4)
    }
    if (step === 4) void createOrganization()
  }

  const createOrganization = async () => {
    try {
      await register({ organizationSlug: organizationCode, name, email, password, apartment: DEFAULT_APARTMENT, block: DEFAULT_BLOCK })
      goTo(5)
    } catch (err: unknown) {
      const code = typeof err === "object" && err && "code" in err ? String((err as { code?: unknown }).code || "") : ""
      setError(code === "INVALID_CONDOMINIUM_CODE" ? "Este código de acesso já está em uso. Volte e escolha outro." : "Não foi possível criar seu cadastro. Tente novamente.")
    }
  }

  return (
    <main className="shadcn-pilot tw:min-h-dvh tw:bg-background tw:text-foreground">
      <div className="tw:grid tw:min-h-dvh tw:lg:grid-cols-[minmax(380px,5fr)_7fr]">
        <SignUpAside step={step} organizationName={organizationName} organizationCode={organizationCode} planName={currentPlan?.name} />

        <div className="tw:flex tw:min-h-dvh tw:flex-col tw:px-5 tw:py-6 tw:sm:px-10 tw:lg:px-16 tw:lg:py-10">
          <header className="tw:flex tw:items-center tw:justify-between tw:gap-4">
            <span className="tw:flex tw:items-center tw:gap-2 tw:lg:invisible">
              <img src="/images/seu-ze-mascot.png" alt="" className="tw:size-9" />
              <span className="tw:text-lg tw:font-extrabold tw:tracking-tight tw:text-primary">
                Seu.<span className="tw:text-success">Zé</span>
              </span>
            </span>
            <p className="tw:text-sm tw:text-muted-foreground">
              Já tem uma conta?{" "}
              <Link to="/login" className="tw:font-semibold tw:text-primary tw:underline-offset-4 tw:hover:underline tw:focus-visible:outline-2 tw:focus-visible:outline-offset-2 tw:focus-visible:outline-ring">
                Entrar
              </Link>
            </p>
          </header>

          {step < 5 && (
            <div className="tw:mt-6 tw:flex tw:flex-col tw:gap-2 tw:lg:hidden" aria-hidden="true">
              <div className="tw:flex tw:gap-1.5">
                {STEPS.map((item, index) => (
                  <span key={item.label} className={`tw:h-1.5 tw:flex-1 tw:rounded-full ${index + 1 <= step ? "tw:bg-primary" : "tw:bg-muted"}`} />
                ))}
              </div>
              <span className="tw:text-xs tw:text-muted-foreground">{STEPS[step - 1].label}</span>
            </div>
          )}

          <div className="tw:flex tw:flex-1 tw:items-start tw:justify-center tw:py-10 tw:lg:items-center">
            {step < 5 ? (
              <form key={step} onSubmit={submitStep} noValidate className="tw:flex tw:w-full tw:max-w-xl tw:flex-col tw:gap-8">
                {step === 1 && (
                  <>
                    <StepHeading step={1} title="Vamos conhecer seu condomínio" description="Essas informações criam o espaço que sua comunidade vai usar todos os dias." />
                    <div className="tw:flex tw:flex-col tw:gap-5">
                      <Field label="Nome do condomínio" htmlFor="organizationName">
                        <Input id="organizationName" className={FIELD_CLASS} autoComplete="organization" placeholder="Residencial Flores" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} autoFocus required />
                      </Field>
                      <Field
                        label="Código de acesso"
                        htmlFor="organizationSlug"
                        hint={isSlugEdited ? "Use letras, números e hífens. Os moradores digitam este código no login." : "Sugerimos um código a partir do nome. Você pode alterá-lo."}
                      >
                        <div className="tw:relative">
                          <span className="tw:pointer-events-none tw:absolute tw:inset-y-0 tw:left-3 tw:flex tw:items-center tw:font-mono tw:text-muted-foreground" aria-hidden="true">#</span>
                          <Input
                            id="organizationSlug"
                            className={`${FIELD_CLASS} tw:pl-8 tw:font-mono tw:uppercase`}
                            autoCapitalize="none"
                            spellCheck={false}
                            placeholder="residencial-flores"
                            value={isSlugEdited ? organizationSlug : organizationCode}
                            onChange={(e) => {
                              setIsSlugEdited(true)
                              setOrganizationSlug(e.target.value)
                            }}
                            aria-describedby="organizationSlug-hint"
                            required
                          />
                        </div>
                      </Field>
                      <Field label="Quantas unidades seu condomínio tem?" htmlFor="unitCount" hint="Conte todas as unidades: apartamentos, casas ou salas comerciais.">
                        <Input
                          id="unitCount"
                          className={`${FIELD_CLASS} tw:sm:max-w-48`}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="Ex.: 48"
                          value={unitCountInput}
                          onChange={(e) => setUnitCountInput(e.target.value.replace(/\D/g, ""))}
                          aria-describedby="unitCount-hint"
                          required
                        />
                      </Field>
                      <div className="tw:grid tw:gap-5 tw:sm:grid-cols-2">
                        <Field label="Endereço" htmlFor="address" optional>
                          <Input id="address" className={FIELD_CLASS} autoComplete="street-address" placeholder="Rua, número e cidade" value={address} onChange={(e) => setAddress(e.target.value)} />
                        </Field>
                        <Field label="Telefone" htmlFor="phone" optional>
                          <Input id="phone" className={FIELD_CLASS} type="tel" autoComplete="tel" placeholder="(11) 99999-9999" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </Field>
                      </div>
                    </div>
                  </>
                )}

                {step === 2 && unitCount !== null && (
                  <PlanStep billingCycle={billingCycle} onBillingCycleChange={setBillingCycle} unitCount={unitCount} onUnitCountChange={applyUnitCount} selectedPlan={currentPlan} onSelectPlan={selectPlan} notice={planNotice} />
                )}

                {step === 3 && (
                  <>
                    <StepHeading step={3} title="Quem vai administrar?" description="Você será o primeiro administrador e poderá convidar outras pessoas depois." />
                    <div className="tw:flex tw:flex-col tw:gap-5">
                      <Field label="Nome completo" htmlFor="adminName">
                        <Input id="adminName" className={FIELD_CLASS} autoComplete="name" placeholder="Maria Souza" value={name} onChange={(e) => setName(e.target.value)} autoFocus required />
                      </Field>
                      <Field label="E-mail" htmlFor="adminEmail">
                        <Input id="adminEmail" className={FIELD_CLASS} type="email" autoComplete="email" placeholder="maria@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                      </Field>
                      <div className="tw:grid tw:gap-5 tw:sm:grid-cols-2">
                        <Field label="Senha" htmlFor="password">
                          <Input id="password" className={FIELD_CLASS} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-policy" required />
                        </Field>
                        <Field label="Confirmar senha" htmlFor="confirmPassword">
                          <Input id="confirmPassword" className={FIELD_CLASS} type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                        </Field>
                      </div>
                      <p id="password-policy" className="tw:-mt-2 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">{PASSWORD_POLICY_HINT}</p>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <StepHeading step={4} title="Tudo certo para começar?" description="Confira as informações antes de criar o acesso." />
                    <div className="tw:flex tw:flex-col tw:gap-5 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5 tw:sm:p-6">
                      <ReviewSection title="Condomínio" onEdit={() => goTo(1)}>
                        <ReviewRow label="Nome" value={organizationName} />
                        <ReviewRow label="Código" value={`#${organizationCode.toUpperCase()}`} />
                        <ReviewRow label="Endereço" value={address || "Não informado"} />
                        <ReviewRow label="Telefone" value={phone || "Não informado"} />
                      </ReviewSection>
                      <ReviewSection title="Plano" onEdit={() => goTo(2)}>
                        <ReviewRow label="Plano" value={currentPlan?.name ?? "Não selecionado"} />
                        <ReviewRow label="Unidades" value={unitCount !== null ? formatUnitCount(unitCount) : "Não informado"} />
                        <ReviewRow label="Periodicidade" value={billingCycle === "annual" ? "Anual · 5% de desconto" : "Mensal"} />
                        <ReviewRow label="Valor" value={currentPlan ? `R$ 0 durante o teste · ${describePlanPrice(currentPlan, billingCycle)} se você decidir continuar` : "—"} />
                      </ReviewSection>
                      <ReviewSection title="Administrador" onEdit={() => goTo(3)}>
                        <ReviewRow label="Nome" value={name} />
                        <ReviewRow label="E-mail" value={email} />
                      </ReviewSection>
                    </div>
                  </>
                )}

                <FormError message={error} />

                <div className="tw:flex tw:flex-col-reverse tw:gap-3 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
                  {step > 1 ? (
                    <Button type="button" variant="ghost" className="tw:h-11" onClick={() => goTo((step - 1) as Step)} disabled={isLoading}>
                      <ArrowLeft aria-hidden="true" /> Voltar
                    </Button>
                  ) : (
                    <span className="tw:hidden tw:sm:block" />
                  )}
                  <Button type="submit" className="tw:h-11 tw:px-6" disabled={isLoading} aria-busy={isLoading}>
                    {isLoading && <Loader2 className="tw:animate-spin" aria-hidden="true" />}
                    {step === 4 ? (isLoading ? "Criando cadastro" : "Criar cadastro") : step === 2 ? "Continuar para a configuração" : "Continuar"}
                    {step < 4 && <ArrowRight aria-hidden="true" />}
                  </Button>
                </div>
              </form>
            ) : (
              <section className="tw:flex tw:w-full tw:max-w-md tw:flex-col tw:items-center tw:gap-8 tw:text-center" aria-labelledby="signup-success-title">
                <span className="tw:flex tw:size-16 tw:items-center tw:justify-center tw:rounded-full tw:bg-success/10 tw:text-success">
                  <CheckCircle2 className="tw:size-8" aria-hidden="true" />
                </span>
                <div className="tw:flex tw:flex-col tw:gap-3">
                  <h2 id="signup-success-title" className="tw:text-balance tw:text-3xl tw:font-semibold tw:tracking-tight">
                    {organizationName} está pronto
                  </h2>
                  <p className="tw:text-pretty tw:text-base tw:leading-relaxed tw:text-muted-foreground">
                    Compartilhe o código abaixo com os moradores. Eles vão usá-lo para entrar no Seu.Zé.
                  </p>
                </div>
                <AccessPreview organizationName={organizationName} organizationCode={organizationCode} planName={currentPlan?.name} className="tw:w-full tw:text-left tw:shadow-lg" />
                <div className="tw:flex tw:w-full tw:items-start tw:gap-3 tw:rounded-xl tw:bg-muted tw:p-4 tw:text-left">
                  <CalendarClock className="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-primary" aria-hidden="true" />
                  <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
                    <span className="tw:font-semibold tw:text-foreground">Seu teste de {TRIAL_DAYS} dias ainda não começou.</span> Ele começa quando a configuração estiver concluída e você puder convidar os moradores. Nenhum dado de pagamento é necessário.
                  </p>
                </div>
                <Button type="button" className="tw:h-11 tw:w-full" onClick={() => navigate("/login")}>
                  Ir para o login <ArrowRight aria-hidden="true" />
                </Button>
              </section>
            )}
          </div>

          <footer className="tw:flex tw:items-center tw:justify-center tw:gap-2 tw:text-xs tw:text-muted-foreground">
            <LockKeyhole className="tw:size-3.5" aria-hidden="true" /> Seus dados são protegidos e usados apenas para configurar seu acesso.
          </footer>
        </div>
      </div>
    </main>
  )
}

export default SignUp
