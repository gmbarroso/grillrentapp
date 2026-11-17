import { usePlanCatalog } from '../../../hooks/onboarding/usePlanCatalog'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Check } from 'lucide-react'
import { BillingToggle } from '../../SignUp/BillingToggle'
import { PlanPicker } from '../../SignUp/PlanPicker'
import { MAX_UNIT_COUNT, UNIT_COUNT_ERROR, formatMoney, formatPlanUnitRange, formatUnitCount, getApplicablePlans, getPlanPricing, getRecommendedPlan, parseUnitCount, type BillingCycle } from '../../SignUp/signupData'

export function LandingPricing() {
  const { plans } = usePlanCatalog()
  const [unitsInput, setUnitsInput] = useState('48')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const unitCount = parseUnitCount(unitsInput)
  const recommended = unitCount !== null ? getRecommendedPlan(unitCount, plans) : null
  const price = recommended ? getPlanPricing(recommended, billingCycle) : null
  const signupHref = recommended && unitCount !== null
    ? `/signup?${new URLSearchParams({ units: String(unitCount), plan: recommended.id, billing: billingCycle })}`
    : '/signup'

  return (
    <section id="planos" aria-labelledby="pricing-title" className="landing-pricing shadcn-pilot tw:mx-auto tw:max-w-7xl tw:px-6 tw:pb-24 tw:pt-8 tw:lg:px-10 tw:lg:pb-32">
      <div className="tw:flex tw:flex-col tw:justify-between tw:gap-6 tw:lg:flex-row tw:lg:items-end">
        <div className="tw:max-w-2xl">
          <p className="tw:mb-4 tw:text-sm tw:font-semibold tw:uppercase tw:tracking-[0.18em] tw:text-success">Planos que acompanham seu condomínio</p>
          <h2 id="pricing-title" className="tw:text-balance tw:text-4xl tw:font-bold tw:tracking-[-0.04em] tw:sm:text-5xl">Quanto custa por apartamento?</h2>
          <p className="tw:mt-5 tw:text-lg tw:leading-8 tw:text-muted-foreground">Veja quanto o investimento do condomínio representa por apartamento. Ajuste a quantidade e descubra o valor para a sua realidade.</p>
        </div>
        <BillingToggle value={billingCycle} onChange={setBillingCycle} />
      </div>

      <div className="tw:my-10 tw:grid tw:gap-8 tw:rounded-3xl tw:border tw:border-border tw:bg-card tw:p-6 tw:sm:p-8 tw:lg:grid-cols-[1.3fr_1fr] tw:lg:gap-12">
        <div className="tw:flex tw:flex-col tw:gap-5">
          <div className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-4">
            <label htmlFor="landing-units" className="tw:flex tw:items-center tw:gap-2 tw:font-semibold"><Building2 className="tw:size-5 tw:text-primary" aria-hidden="true" /> Quantidade de apartamentos</label>
            <input id="landing-units" type="number" min={1} max={MAX_UNIT_COUNT} step={1} inputMode="numeric" value={unitsInput} onChange={(event) => setUnitsInput(event.target.value)} aria-invalid={unitCount === null} aria-describedby="landing-units-hint" className="tw:w-28 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:px-3 tw:py-2 tw:text-center tw:text-xl tw:font-semibold tw:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring" />
          </div>
          <label htmlFor="landing-units-range" className="tw:sr-only">Simular quantidade de apartamentos</label>
          <input id="landing-units-range" type="range" min={1} max={Math.max(300, unitCount ?? 1)} step={1} value={unitCount ?? 1} onChange={(event) => setUnitsInput(event.target.value)} className="tw:w-full tw:cursor-pointer tw:accent-primary" />
          <div className="tw:flex tw:flex-wrap tw:gap-2">
            {[40, 80, 120, 200].map((count) => <button key={count} type="button" onClick={() => setUnitsInput(String(count))} aria-pressed={unitCount === count} className="tw:rounded-full tw:border tw:border-border tw:px-3 tw:py-1.5 tw:text-sm tw:text-muted-foreground tw:transition-colors tw:hover:border-primary tw:hover:text-primary tw:aria-pressed:border-primary tw:aria-pressed:bg-primary/5 tw:aria-pressed:text-primary">{count} apartamentos</button>)}
          </div>
          <p id="landing-units-hint" className={unitCount === null ? 'tw:text-sm tw:text-destructive' : 'tw:text-sm tw:text-muted-foreground'}>{unitCount === null ? UNIT_COUNT_ERROR : 'Você também pode contar casas ou salas comerciais.'}</p>
          <div className="tw:rounded-xl tw:bg-muted/60 tw:p-4 tw:text-sm tw:leading-6 tw:text-muted-foreground">
            <p className="tw:font-semibold tw:text-foreground">Como o valor é calculado</p>
            <p className="tw:mt-1">Dividimos o valor total do plano pela quantidade de unidades. Os planos têm três faixas: até 80 unidades, de 81 a 160 e acima de 160. Ao passar de uma faixa para a outra, o valor total muda.</p>
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true" className="tw:flex tw:flex-col tw:justify-center tw:gap-3 tw:rounded-2xl tw:bg-primary/5 tw:p-6">
          {recommended && price && unitCount !== null ? <>
            <p className="tw:text-sm tw:font-medium tw:text-muted-foreground">Investimento por apartamento</p>
            <p className="tw:text-5xl tw:font-bold tw:tracking-[-0.05em] tw:text-primary tw:sm:text-6xl">{formatMoney(price.monthlyEquivalent / unitCount)}</p>
            <p className="tw:text-sm tw:text-muted-foreground">por mês, aproximadamente{billingCycle === 'annual' ? ' · equivalente no plano anual' : ''}</p>
            <div className="tw:mt-2 tw:flex tw:flex-col tw:gap-2 tw:border-t tw:border-primary/15 tw:pt-4">
              <p className="tw:text-base tw:font-semibold">{recommended.name} · {formatUnitCount(unitCount)}</p>
              <p className="tw:text-sm tw:leading-6 tw:text-muted-foreground">
                Total do condomínio: <span className="tw:font-semibold tw:text-foreground">{formatMoney(price.monthlyEquivalent)}/mês{billingCycle === 'annual' ? ' equivalente' : ''}</span>.
                {billingCycle === 'annual' && <span className="tw:block">{formatMoney(price.total)} por ano, com 5% de desconto.</span>}
              </p>
              <p className="tw:text-xs tw:text-muted-foreground">Faixa atual: {formatPlanUnitRange(recommended).toLocaleLowerCase("pt-BR")}.</p>
            </div>
            <Link to={signupHref} className="signup-cta tw:mt-3 tw:inline-flex tw:items-center tw:justify-center tw:rounded-full tw:px-5 tw:py-3 tw:text-sm tw:font-semibold">Testar grátis por 15 dias</Link>
          </> : <p className="tw:text-sm tw:text-muted-foreground">Informe a quantidade de apartamentos para ver sua sugestão.</p>}
        </div>
      </div>

      {unitCount !== null && <PlanPicker plans={getApplicablePlans(unitCount, plans)} value={recommended?.id ?? null} billingCycle={billingCycle} recommendedPlanId={recommended?.id} getSignupHref={(plan) => `/signup?${new URLSearchParams({ units: String(unitCount), plan: plan.id, billing: billingCycle })}`} />}
      <p className="tw:mt-6 tw:flex tw:items-center tw:gap-2 tw:text-sm tw:text-muted-foreground"><Check className="tw:size-4 tw:shrink-0 tw:text-success" aria-hidden="true" /> Teste por 15 dias grátis. Economize 5% ao escolher o plano anual.</p>
    </section>
  )
}
