import type React from "react"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CreditCard, LockKeyhole, Building2, Hash, Mail, MapPin, Phone, Sparkles, User, Users } from "lucide-react"
import { BrandMark } from "../../components"
import { Button as UiButton } from "../../components/ui/button"
import { Card as UiCard } from "../../components/ui/card"
import { Input as UiInput } from "../../components/ui/input"
import { useRegisterUser } from "../../hooks/user/useRegisterUser"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { meetsPasswordPolicy } from "../../utils/passwordPolicy"

type Step = 1 | 2 | 3 | 4 | 5

const DEFAULT_APARTMENT = "000"
const DEFAULT_BLOCK = "1"
const PASSWORD_POLICY_HINT = "Use 8+ caracteres, com 1 letra maiúscula, 1 número e 1 caractere especial."
const plans = [
  { id: "essencial", name: "Essencial", price: "89", description: "Para organizar a rotina", residents: "Até 50 unidades", features: ["Avisos e comunicados", "Reservas de espaços", "Gestão de moradores"] },
  { id: "gestao", name: "Gestão", price: "149", description: "Mais controle para crescer", residents: "Até 150 unidades", features: ["Tudo do Essencial", "Comunicação por WhatsApp", "Relatórios administrativos"], recommended: true },
  { id: "completo", name: "Completo", price: "249", description: "Recursos para toda a operação", residents: "Unidades ilimitadas", features: ["Tudo do Gestão", "Suporte prioritário", "Configurações avançadas"] },
]

const SignUp = () => {
  const navigate = useNavigate()
  const { register, isLoading } = useRegisterUser()
  const [step, setStep] = useState<Step>(1)
  const [error, setError] = useState<string | null>(null)
  const [organizationName, setOrganizationName] = useState("")
  const [organizationSlug, setOrganizationSlug] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [selectedPlan, setSelectedPlan] = useState("gestao")
  const normalizedOrganizationSlug = useMemo(() => normalizeOrganizationSlug(organizationSlug), [organizationSlug])
  const currentPlan = plans.find((plan) => plan.id === selectedPlan) ?? plans[1]

  const next = (target: Step) => {
    setError(null)
    setStep(target)
  }

  const validateOrganization = () => {
    setError(null)
    if (!organizationName.trim()) return setError("Informe o nome do condomínio.")
    if (!normalizedOrganizationSlug) return setError("Use um código válido, com letras e números.")
    next(2)
  }

  const validateAdmin = () => {
    setError(null)
    if (!name.trim() || !email.trim()) return setError("Preencha seu nome e e-mail.")
    if (!meetsPasswordPolicy(password)) return setError(PASSWORD_POLICY_HINT)
    if (password !== confirmPassword) return setError("As senhas não conferem.")
    next(3)
  }

  const createOrganization = async () => {
    setError(null)
    if (!normalizedOrganizationSlug) return setError("Revise o código do condomínio e tente novamente.")
    try {
      await register({ organizationSlug: normalizedOrganizationSlug, name, email, password, apartment: DEFAULT_APARTMENT, block: Number(DEFAULT_BLOCK) })
      setStep(5)
    } catch (err: unknown) {
      const code = typeof err === "object" && err && "code" in err ? String((err as { code?: unknown }).code || "") : ""
      setError(code === "INVALID_CONDOMINIUM_CODE" ? "Este código não está disponível. Tente outro." : "Não foi possível criar seu cadastro. Tente novamente.")
    }
  }

  const steps = ["Condomínio", "Administrador", "Plano", "Revisão"]

  return (
    <main className="shadcn-pilot tw:min-h-dvh tw:bg-background tw:text-foreground">
      <div className="tw:grid tw:min-h-dvh tw:lg:grid-cols-[minmax(320px,0.82fr)_minmax(600px,1.18fr)]">
        <aside className="tw:hidden tw:flex-col tw:justify-between tw:bg-primary tw:p-10 tw:text-primary-foreground tw:lg:flex tw:xl:p-14">
          <div className="tw:flex tw:items-center tw:gap-3">
            <div className="tw:flex tw:size-12 tw:items-center tw:justify-center tw:rounded-xl tw:bg-card"><BrandMark compact /></div>
            <span className="tw:text-lg tw:font-semibold">Seu.Zé</span>
          </div>
          <div className="tw:flex tw:max-w-md tw:flex-col tw:gap-6">
            <div className="tw:flex tw:size-14 tw:items-center tw:justify-center tw:rounded-2xl tw:bg-card/15"><Building2 aria-hidden="true" /></div>
            <div className="tw:flex tw:flex-col tw:gap-4">
              <h1 className="tw:text-balance tw:text-4xl tw:font-semibold tw:leading-tight">Seu condomínio, mais simples de cuidar.</h1>
              <p className="tw:text-base tw:leading-relaxed tw:text-primary-foreground/80">Uma rotina mais organizada para a administração e mais prática para cada morador.</p>
            </div>
            <div className="tw:flex tw:flex-col tw:gap-3 tw:pt-2">
              {["Avisos chegam a todos", "Reservas sem planilhas", "Moradores conectados à gestão"].map((item) => <div key={item} className="tw:flex tw:items-center tw:gap-3 tw:text-sm"><span className="tw:flex tw:size-6 tw:items-center tw:justify-center tw:rounded-full tw:bg-card/15"><Check aria-hidden="true" /></span>{item}</div>)}
            </div>
          </div>
          <p className="tw:text-sm tw:text-primary-foreground/70">Gestão condominial feita para o dia a dia.</p>
        </aside>

        <section className="tw:flex tw:min-h-dvh tw:flex-col tw:items-center tw:px-4 tw:py-6 tw:sm:px-8 tw:sm:py-10">
          <header className="tw:flex tw:w-full tw:max-w-3xl tw:items-center tw:justify-between tw:gap-4">
            <div className="tw:flex tw:items-center tw:gap-3 tw:lg:hidden"><BrandMark compact /><span className="tw:font-semibold">Seu.Zé</span></div>
            <p className="tw:ml-auto tw:text-sm tw:text-muted-foreground">Já tem uma conta? <button className="tw:font-semibold tw:text-primary tw:underline-offset-4 hover:tw:underline" onClick={() => navigate("/login")}>Entrar</button></p>
          </header>

          {step < 5 ? <div className="tw:my-8 tw:w-full tw:max-w-3xl tw:flex-1">
            <div className="tw:mb-8 tw:flex tw:flex-col tw:gap-5">
              <div className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-medium tw:text-primary"><Sparkles aria-hidden="true" /> Comece a organizar seu condomínio</div>
              <div className="tw:flex tw:items-start tw:justify-between tw:gap-2" aria-label={`Etapa ${step} de 4`}>
                {steps.map((label, index) => { const number = index + 1; const active = number === step; const complete = number < step; return <div key={label} className="tw:flex tw:flex-1 tw:flex-col tw:gap-2"><div className={`tw:h-1 tw:rounded-full ${complete || active ? "tw:bg-primary" : "tw:bg-muted"}`} /><span className={`tw:text-xs tw:sm:text-sm ${active ? "tw:font-semibold tw:text-foreground" : "tw:text-muted-foreground"}`}>{label}</span></div> })}
              </div>
            </div>

            {step === 1 && <div className="tw:flex tw:flex-col tw:gap-6"><div><h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Vamos conhecer seu condomínio</h2><p className="tw:mt-2 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">Esses dados criam o espaço que sua comunidade vai usar.</p></div>
              <UiCard className="tw:gap-5 tw:p-5 tw:sm:p-7">
                <Field label="Nome do condomínio" id="organizationName" icon={<Building2 aria-hidden="true" />}><UiInput id="organizationName" autoComplete="organization" placeholder="Ex.: Residencial Flores" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} /></Field>
                <Field label="Código de acesso" id="organizationSlug" icon={<Hash aria-hidden="true" />}><UiInput id="organizationSlug" autoCapitalize="characters" placeholder="Ex.: RESIDENCIALFLORES" value={organizationSlug} onChange={(e) => setOrganizationSlug(e.target.value)} /><p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">Será o código que os moradores usam para entrar no app.</p></Field>
                <Field label="Endereço" id="address" icon={<MapPin aria-hidden="true" />}><UiInput id="address" autoComplete="street-address" placeholder="Rua, número e cidade" value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
                <Field label="Telefone para contato" id="phone" icon={<Phone aria-hidden="true" />}><UiInput id="phone" type="tel" autoComplete="tel" placeholder="(11) 99999-9999" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
                {error && <p className="tw:text-sm tw:text-destructive" role="alert">{error}</p>}
                <UiButton type="button" className="tw:h-11 tw:w-full" onClick={validateOrganization}>Continuar <ArrowRight data-icon="inline-end" /></UiButton>
              </UiCard>
            </div>}

            {step === 2 && <div className="tw:flex tw:flex-col tw:gap-6"><div><h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Quem vai administrar?</h2><p className="tw:mt-2 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">Você será o primeiro administrador do condomínio.</p></div>
              <UiCard className="tw:gap-5 tw:p-5 tw:sm:p-7">
                <Field label="Seu nome completo" id="adminName" icon={<User aria-hidden="true" />}><UiInput id="adminName" autoComplete="name" placeholder="Como podemos chamar você?" value={name} onChange={(e) => setName(e.target.value)} /></Field>
                <Field label="E-mail" id="adminEmail" icon={<Mail aria-hidden="true" />}><UiInput id="adminEmail" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
                <div className="tw:grid tw:gap-5 tw:sm:grid-cols-2"><Field label="Criar senha" id="password" icon={<LockKeyhole aria-hidden="true" />}><UiInput id="password" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} /></Field><Field label="Confirmar senha" id="confirmPassword"><UiInput id="confirmPassword" type="password" autoComplete="new-password" placeholder="Digite novamente" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></Field></div>
                <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">{PASSWORD_POLICY_HINT}</p>
                {error && <p className="tw:text-sm tw:text-destructive" role="alert">{error}</p>}
                <div className="tw:flex tw:flex-col-reverse tw:gap-3 tw:sm:flex-row tw:sm:justify-between"><UiButton type="button" variant="outline" className="tw:h-11" onClick={() => next(1)}><ArrowLeft data-icon="inline-start" /> Voltar</UiButton><UiButton type="button" className="tw:h-11" onClick={validateAdmin}>Escolher plano <ArrowRight data-icon="inline-end" /></UiButton></div>
              </UiCard>
            </div>}

            {step === 3 && <div className="tw:flex tw:flex-col tw:gap-6"><div><h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Escolha o plano ideal</h2><p className="tw:mt-2 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">Planos mensais que acompanham o tamanho do seu condomínio.</p></div>
              <div className="tw:grid tw:gap-3 tw:xl:grid-cols-3" role="radiogroup" aria-label="Planos mensais">
                {plans.map((plan) => <button key={plan.id} type="button" role="radio" aria-checked={selectedPlan === plan.id} onClick={() => setSelectedPlan(plan.id)} className={`tw:relative tw:flex tw:flex-col tw:gap-4 tw:rounded-xl tw:border tw:bg-card tw:p-5 tw:text-left tw:transition-colors ${selectedPlan === plan.id ? "tw:border-primary tw:ring-2 tw:ring-primary/20" : "tw:border-border hover:tw:border-primary/50"}`}>
                  {plan.recommended && <span className="tw:absolute tw:-top-3 tw:right-4 tw:rounded-full tw:bg-primary tw:px-3 tw:py-1 tw:text-xs tw:font-semibold tw:text-primary-foreground">Mais escolhido</span>}
                  <span className="tw:flex tw:items-start tw:justify-between tw:gap-3"><span><span className="tw:block tw:font-semibold">{plan.name}</span><span className="tw:mt-1 tw:block tw:text-sm tw:text-muted-foreground">{plan.description}</span></span><span className={`tw:flex tw:size-5 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border ${selectedPlan === plan.id ? "tw:border-primary tw:bg-primary tw:text-primary-foreground" : "tw:border-border"}`}>{selectedPlan === plan.id && <Check aria-hidden="true" />}</span></span>
                  <span className="tw:flex tw:items-baseline tw:gap-1"><span className="tw:text-sm tw:text-muted-foreground">R$</span><span className="tw:text-3xl tw:font-semibold">{plan.price}</span><span className="tw:text-sm tw:text-muted-foreground">/ mês</span></span>
                  <span className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:text-muted-foreground"><Users aria-hidden="true" />{plan.residents}</span>
                  <span className="tw:flex tw:flex-col tw:gap-2 tw:border-t tw:border-border tw:pt-4">{plan.features.map((feature) => <span key={feature} className="tw:flex tw:items-center tw:gap-2 tw:text-sm"><Check aria-hidden="true" className="tw:text-success" />{feature}</span>)}</span>
                </button>)}
              </div>
              <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">Valores ilustrativos para esta proposta de tela. A seleção não inicia cobrança.</p>
              <div className="tw:flex tw:flex-col-reverse tw:gap-3 tw:sm:flex-row tw:sm:justify-between"><UiButton type="button" variant="outline" className="tw:h-11" onClick={() => next(2)}><ArrowLeft data-icon="inline-start" /> Voltar</UiButton><UiButton type="button" className="tw:h-11" onClick={() => next(4)}>Revisar cadastro <ArrowRight data-icon="inline-end" /></UiButton></div>
            </div>}

            {step === 4 && <div className="tw:flex tw:flex-col tw:gap-6"><div><h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Tudo certo para começar?</h2><p className="tw:mt-2 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">Confira as informações antes de criar o acesso.</p></div>
              <UiCard className="tw:gap-5 tw:p-5 tw:sm:p-7">
                <Review title="Condomínio"><ReviewRow label="Nome" value={organizationName} /><ReviewRow label="Código" value={normalizedOrganizationSlug} /><ReviewRow label="Endereço" value={address || "Não informado"} /><ReviewRow label="Telefone" value={phone || "Não informado"} /></Review>
                <Review title="Administrador"><ReviewRow label="Nome" value={name} /><ReviewRow label="E-mail" value={email} /><ReviewRow label="Perfil" value="Administrador" /></Review>
                <Review title="Plano selecionado"><ReviewRow label={currentPlan.name} value={`R$ ${currentPlan.price} / mês`} /><p className="tw:mt-2 tw:text-sm tw:text-muted-foreground">{currentPlan.residents} · Cobrança recorrente ainda não conectada nesta etapa.</p></Review>
                {error && <p className="tw:text-sm tw:text-destructive" role="alert">{error}</p>}
                <div className="tw:flex tw:flex-col-reverse tw:gap-3 tw:sm:flex-row tw:sm:justify-between"><UiButton type="button" variant="outline" className="tw:h-11" onClick={() => next(3)} disabled={isLoading}><ArrowLeft data-icon="inline-start" /> Alterar plano</UiButton><UiButton type="button" className="tw:h-11" onClick={createOrganization} disabled={isLoading}>{isLoading ? "Criando cadastro…" : "Criar cadastro"}</UiButton></div>
              </UiCard>
            </div>}
          </div> : <div className="tw:my-auto tw:flex tw:w-full tw:max-w-xl tw:flex-col tw:items-center tw:gap-6 tw:py-12 tw:text-center"><span className="tw:flex tw:size-16 tw:items-center tw:justify-center tw:rounded-full tw:bg-muted tw:text-success"><CheckCircle2 aria-hidden="true" /></span><div className="tw:flex tw:flex-col tw:gap-3"><h2 className="tw:text-3xl tw:font-semibold">Cadastro criado!</h2><p className="tw:text-base tw:leading-relaxed tw:text-muted-foreground">O espaço de <strong className="tw:text-foreground">{organizationName}</strong> está pronto para começar. A assinatura do plano <strong className="tw:text-foreground">{currentPlan.name}</strong> ainda não foi ativada.</p></div><UiCard className="tw:w-full tw:gap-3 tw:p-5 tw:text-left"><div className="tw:flex tw:items-center tw:gap-3"><CreditCard className="tw:text-primary" aria-hidden="true" /><div><p className="tw:font-semibold">Próximo passo: ativar sua assinatura</p><p className="tw:mt-1 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">O checkout recorrente precisa ser conectado ao backend antes de iniciar cobranças.</p></div></div></UiCard><UiButton type="button" className="tw:h-11" onClick={() => navigate("/login")}>Ir para o login <ArrowRight data-icon="inline-end" /></UiButton><p className="tw:text-xs tw:text-muted-foreground">Código de acesso do condomínio: <strong className="tw:text-foreground">{normalizedOrganizationSlug}</strong></p></div>}

          <footer className="tw:mt-auto tw:flex tw:w-full tw:max-w-3xl tw:items-center tw:justify-center tw:gap-2 tw:pt-6 tw:text-xs tw:text-muted-foreground"><LockKeyhole aria-hidden="true" /> Seus dados são protegidos e usados para configurar seu acesso.</footer>
        </section>
      </div>
    </main>
  )
}

function Field({ label, id, icon, children }: { label: string; id: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return <div className="tw:flex tw:flex-col tw:gap-2"><label htmlFor={id} className="tw:text-sm tw:font-medium">{label}</label><div className="tw:relative tw:flex tw:items-center">{icon && <span className="tw:pointer-events-none tw:absolute tw:left-3 tw:text-muted-foreground">{icon}</span>}<div className={`tw:w-full ${icon ? "tw:[&_input]:pl-10" : ""}`}>{children}</div></div></div>
}

function Review({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="tw:rounded-lg tw:border tw:border-border tw:p-4"><h3 className="tw:mb-3 tw:text-sm tw:font-semibold">{title}</h3><div className="tw:flex tw:flex-col tw:gap-2">{children}</div></section>
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return <div className="tw:flex tw:items-start tw:justify-between tw:gap-4 tw:text-sm"><dt className="tw:text-muted-foreground">{label}</dt><dd className="tw:m-0 tw:text-right tw:font-medium">{value}</dd></div>
}

export default SignUp
