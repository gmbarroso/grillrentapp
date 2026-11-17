import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { PlanPicker } from '../SignUp/PlanPicker'
import { BillingToggle } from '../SignUp/BillingToggle'
import {
  describePlanPrice,
  formatUnitCount,
  getApplicablePlans,
  isPlanSelectable,
  type BillingCycle,
} from '../SignUp/signupData'
import { usePlanCatalog } from '../../hooks/onboarding/usePlanCatalog'
import { onboardingRequest } from '../../hooks/onboarding/onboarding-api'
import { useOrganizationSettings } from '../../hooks/organization/useOrganizationSettings'
import { Button } from '../../components/ui/button'
const WHATSAPP_CONTACT_URL = `https://wa.me/5521987645108?text=${encodeURIComponent('Olá! Quero conversar sobre o Seu.Zé e os planos para meu condomínio.')}`

export default function Plans() {
  const { organization, mutate } = useOrganizationSettings()
  const catalog = usePlanCatalog()
  const [planId, setPlanId] = useState<string | null>(null)
  const [cycle, setCycle] = useState<BillingCycle | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const value =
    planId ?? organization?.requestedPlanId ?? organization?.planId ?? null
  const billing =
    cycle ??
    organization?.requestedBillingCycle ??
    organization?.billingCycle ??
    'monthly'
  const selected = catalog.plans.find((plan) => plan.id === value)
  const count = organization?.unitCount
  const submit = async () => {
    if (!selected || !catalog.version || !count || busy) return
    setBusy(true)
    setMessage('')
    try {
      const result = await onboardingRequest<{ message: string }>(
        'purchase-request',
        {
          planId: selected.id,
          billingCycle: billing,
          pricingVersion: catalog.version,
        },
        undefined,
        true,
      )
      setMessage(result.message)
      await mutate()
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar sua escolha.',
      )
    } finally {
      setBusy(false)
    }
  }
  const contact = organization?.purchaseContactUrl?.startsWith('https://')
    ? organization.purchaseContactUrl
    : null
  return (
    <div className="tw:mx-auto tw:flex tw:max-w-3xl tw:flex-col tw:gap-6">
      <div>
        <h2 className="tw:text-2xl tw:font-semibold">
          Planos do seu condomínio
        </h2>
        <p className="tw:mt-2 tw:text-sm tw:text-muted-foreground">
          {count ? `${formatUnitCount(count)}. ` : ''}Escolha como deseja
          continuar. O pagamento online ainda não está disponível.
        </p>
      </div>
      <BillingToggle value={billing} onChange={setCycle} />
      {catalog.error && (
        <p role="alert">
          Não foi possível atualizar os planos.{' '}
          <Button variant="link" onClick={() => catalog.reload()}>
            Tentar novamente
          </Button>
        </p>
      )}
      {count && (
        <PlanPicker
          plans={getApplicablePlans(count, catalog.plans)}
          value={value}
          onChange={setPlanId}
          billingCycle={billing}
        />
      )}
      {selected && (
        <p className="tw:text-sm">
          {selected.name}: {describePlanPrice(selected, billing)}.
        </p>
      )}
      <Button
        onClick={submit}
        disabled={
          busy ||
          !catalog.version ||
          !selected ||
          !count ||
          !isPlanSelectable(selected, count)
        }
      >
        {busy ? 'Registrando…' : 'Solicitar contratação'}
      </Button>
      <p role="status" className="tw:text-sm tw:empty:hidden">
        {message}
      </p>
      {organization?.purchaseRequestedAt && (
        <p className="tw:text-sm tw:text-muted-foreground">
          Sua preferência foi registrada. A assinatura será ativada quando a
          contratação e o pagamento forem confirmados.
        </p>
      )}
      {contact && (
        <a
          href={contact}
          target="_blank"
          rel="noreferrer"
          className="tw:text-sm tw:font-semibold tw:text-primary tw:hover:underline"
        >
          Falar sobre a contratação
        </a>
      )}
      <section
        aria-labelledby="plans-help-title"
        className="tw:flex tw:flex-col tw:gap-4 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between"
      >
        <div>
          <h3 id="plans-help-title" className="tw:text-base tw:font-semibold">
            Precisa de ajuda? Vamos conversar.
          </h3>
          <p className="tw:mt-1 tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
            Tire suas dúvidas sobre o Seu.Zé e os planos para seu condomínio.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          className="tw:h-11 tw:w-full tw:border-success/40 tw:text-success tw:hover:bg-success/10 tw:hover:text-success tw:sm:w-auto"
        >
          <a
            href={WHATSAPP_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden="true" />
            Conversar pelo WhatsApp
          </a>
        </Button>
      </section>
    </div>
  )
}
