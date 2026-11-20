import LegalAcceptance from '../../components/LegalAcceptance/LegalAcceptance'
import { acceptanceFor, type LegalDocument } from '../../utils/reservationPayments'
import { fetchWithAuthHandling, getApiBaseUrl } from '../../utils/api'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useSWR from 'swr'
import {
  billingDate,
  billingRequest,
  stripeUrl,
  type BillingSummary,
} from '../../hooks/billing/billing-api'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { PlanPicker } from '../SignUp/PlanPicker'
import { BillingToggle } from '../SignUp/BillingToggle'
import {
  describePlanPrice,
  formatUnitCount,
  formatMoney,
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
  const [legalAccepted, setLegalAccepted] = useState(false)
  const { data: terms, error: termsError } = useSWR<{ document: LegalDocument | null }>('legal/service', async () => {
    const response = await fetchWithAuthHandling(`${getApiBaseUrl()}/legal/service`, { cache: 'no-store' })
    if (!response.ok) throw new Error('Não foi possível carregar os termos.')
    return response.json()
  })
  useEffect(() => setLegalAccepted(false), [terms?.document?.sha256])
  const [params] = useSearchParams()
  const requestKey = useRef<{ payload: string; key: string } | null>(null)
  const {
    data: payment,
    error: billingError,
    mutate: refreshBilling,
  } = useSWR<BillingSummary>(
    'billing/subscription',
    () => billingRequest('subscription'),
    { refreshInterval: 30000 },
  )
  const legacy = organization?.subscriptionStatus === 'legacy'
  const contracted =
    payment?.hasBillingSubscription &&
    !['canceled', 'incomplete_expired'].includes(payment.billingStatus || '')
  const paid =
    !!payment?.paidUntil && Date.parse(payment.paidUntil) > Date.now()
  const manage = async () => {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const result = await billingRequest<{ url: string }>('manage', {})
      window.location.assign(stripeUrl(result.url))
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : 'Não foi possível abrir o gerenciamento.',
      )
    } finally {
      setBusy(false)
    }
  }
  const expire = async () => {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await billingRequest('checkout/expire', {})
      requestKey.current = null
      await refreshBilling()
      setMessage(
        'Checkout anterior encerrado. Você pode escolher o plano novamente.',
      )
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : 'Não foi possível encerrar o checkout.',
      )
    } finally {
      setBusy(false)
    }
  }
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
  const currentPlanName =
    catalog.plans.find(
      (plan) => plan.id === (payment?.planId ?? organization?.planId),
    )?.name ??
    organization?.planName ??
    'Seu.Zé'
  const currentCycle = payment?.billingCycle ?? organization?.billingCycle
  const currentAmount = payment?.amountCents ?? organization?.amountCents
  const count = organization?.unitCount
  const submit = async () => {
    if (!selected || !catalog.version || !count || busy || legacy || !payment)
      return
    if (payment.billingEnabled && (!terms || termsError || (terms.document && !legalAccepted))) return setMessage('Leia e aceite os termos antes de continuar.')
    setBusy(true)
    setMessage('')
    try {
      if (payment?.billingEnabled) {
        const body = {
          planId: selected.id,
          billingCycle: billing,
          pricingVersion: catalog.version,
          ...(terms?.document ? { legalAcceptance: acceptanceFor(terms.document) } : {}),
        }
        const payload = JSON.stringify(body)
        if (requestKey.current?.payload !== payload)
          requestKey.current = { payload, key: crypto.randomUUID() }
        const result = await billingRequest<{ url: string }>(
          'checkout',
          body,
          requestKey.current.key,
        )
        window.location.assign(stripeUrl(result.url))
        return
      }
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
        <Link
          to="/admin/settings"
          className="tw:mb-4 tw:inline-flex tw:items-center tw:gap-1 tw:text-sm tw:text-primary tw:hover:underline"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Configurações
        </Link>
        <h2 className="tw:text-2xl tw:font-semibold">
          {payment?.hasBillingSubscription
            ? 'Meu plano'
            : 'Planos do seu condomínio'}
        </h2>
        <p className="tw:mt-2 tw:text-sm tw:text-muted-foreground">
          {count ? `${formatUnitCount(count)}. ` : ''}
          {payment?.hasBillingSubscription
            ? 'Acompanhe sua assinatura, a renovação e o histórico de pagamentos.'
            : payment?.billingEnabled
              ? 'Escolha seu plano e pague com cartão pela Stripe.'
              : 'Escolha como deseja continuar. O pagamento online ainda não está disponível.'}
        </p>
      </div>
      {legacy && (
        <p className="tw:rounded-xl tw:border tw:p-4 tw:text-sm">
          Seu condomínio mantém as condições atuais de acesso. Nenhuma
          assinatura precisa ser contratada.
        </p>
      )}
      {params.get('checkout') === 'canceled' && (
        <p role="status" className="tw:text-sm">
          O checkout foi fechado. Nenhuma contratação foi confirmada por esta
          tela.
        </p>
      )}
      {billingError && (
        <p role="alert" className="tw:text-sm">
          Não foi possível consultar sua assinatura.{' '}
          <button
            type="button"
            className="tw:underline"
            onClick={() => void refreshBilling()}
          >
            Tentar novamente
          </button>
        </p>
      )}
      {payment?.hasBillingSubscription && (
        <section className="tw:space-y-2 tw:rounded-xl tw:border tw:bg-card tw:p-5">
          <h3 className="tw:font-semibold">Sua assinatura</h3>
          <dl className="tw:grid tw:grid-cols-1 tw:gap-4 tw:py-3 tw:sm:grid-cols-3">
            <div>
              <dt className="tw:text-xs tw:text-muted-foreground">
                Plano atual
              </dt>
              <dd className="tw:mt-1 tw:font-semibold">{currentPlanName}</dd>
            </div>
            <div>
              <dt className="tw:text-xs tw:text-muted-foreground">
                Periodicidade
              </dt>
              <dd className="tw:mt-1 tw:font-semibold">
                {currentCycle === 'annual' ? 'Anual' : 'Mensal'}
              </dd>
            </div>
            {currentAmount != null && (
              <div>
                <dt className="tw:text-xs tw:text-muted-foreground">
                  Valor da assinatura
                </dt>
                <dd className="tw:mt-1 tw:font-semibold">
                  {formatMoney(currentAmount / 100)}/
                  {currentCycle === 'annual' ? 'ano' : 'mês'}
                </dd>
              </div>
            )}
          </dl>
          <p className="tw:text-sm">
            {payment.subscriptionStatus === 'trialing'
              ? 'Cartão cadastrado. Seu teste grátis continua.'
              : payment.subscriptionStatus === 'active'
                ? 'Assinatura ativa.'
                : payment.subscriptionStatus === 'past_due'
                  ? 'Há uma cobrança pendente. Atualize seu cartão para regularizar.'
                  : 'Regularize sua assinatura para continuar.'}
          </p>
          {payment.paidUntil && (
            <p className="tw:text-sm">
              Período pago até {billingDate(payment.paidUntil)}.
            </p>
          )}
          {payment.nextBillingAt && (
            <p className="tw:text-sm">
              {payment.subscriptionStatus === 'trialing'
                ? 'Primeira cobrança'
                : 'Próxima cobrança'}
              : {billingDate(payment.nextBillingAt)}.
            </p>
          )}
          {payment.cancelAtPeriodEnd && (
            <p className="tw:text-sm">
              Renovação cancelada. O acesso continua até o fim do período já
              pago ou do teste vigente.
            </p>
          )}
          {payment.graceEndsAt && (
            <p className="tw:text-sm">
              Regularize até {billingDate(payment.graceEndsAt)} para manter as
              operações.
            </p>
          )}
          <Button onClick={manage} disabled={busy}>
            Gerenciar assinatura e cartão
          </Button>
        </section>
      )}
      {!legacy && !contracted && !paid && (
        <>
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
          {terms?.document && payment?.billingEnabled && <LegalAcceptance document={terms.document} accepted={legalAccepted} onChange={setLegalAccepted} disabled={busy} label="Li e aceito os termos e as condições da contratação, incluindo valor, periodicidade e renovação automática." />}
          {termsError && <p role="alert">Não foi possível carregar os termos. Atualize a página para tentar novamente.</p>}
          <Button
            onClick={submit}
            disabled={
              busy ||
              !payment ||
              !catalog.version ||
              !selected ||
              !count ||
              !isPlanSelectable(selected, count)
            }
          >
            {busy
              ? 'Aguarde…'
              : payment?.billingEnabled
                ? 'Continuar para pagamento'
                : 'Solicitar contratação'}
          </Button>
          {payment?.billingEnabled && (
            <p className="tw:text-xs tw:text-muted-foreground">
              Durante o teste, a contratação preserva a data final dos seus 15
              dias grátis. A Stripe confirma a data da primeira cobrança antes
              de concluir. Nos últimos dois dias do teste, aguarde o término
              para contratar.
            </p>
          )}
        </>
      )}
      <p role="status" className="tw:text-sm tw:empty:hidden">
        {message}
      </p>
      {!legacy && !contracted && payment?.billingEnabled && (
        <Button variant="link" onClick={expire} disabled={busy}>
          Encerrar checkout anterior para trocar a seleção
        </Button>
      )}
      {organization?.purchaseRequestedAt &&
        !payment?.hasBillingSubscription &&
        !payment?.billingEnabled && (
          <p className="tw:text-sm tw:text-muted-foreground">
            Sua preferência foi registrada. A assinatura será ativada quando a
            contratação e o pagamento forem confirmados.
          </p>
        )}
      {!!payment?.invoices?.length && (
        <section
          className="tw:space-y-3"
          aria-labelledby="billing-history-title"
        >
          <h3 id="billing-history-title" className="tw:font-semibold">
            Histórico de cobranças
          </h3>
          <ul className="tw:space-y-3">
            {payment.invoices.map((invoice) => (
              <li
                key={invoice.id}
                className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:bg-card tw:p-3 tw:text-sm"
              >
                <span>
                  {billingDate(invoice.issuedAt)} ·{' '}
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: invoice.currency,
                  }).format(invoice.amountPaid / 100)}{' '}
                  ·{' '}
                  {invoice.amountRefunded >= invoice.amountPaid &&
                  invoice.amountRefunded > 0
                    ? 'Reembolsada'
                    : invoice.status === 'paid'
                      ? 'Paga'
                      : invoice.status === 'open'
                        ? 'Pendente'
                        : invoice.status === 'void'
                          ? 'Cancelada'
                          : 'Em processamento'}
                </span>
                {invoice.receiptUrl && (
                  <a
                    href={stripeUrl(invoice.receiptUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tw:text-primary tw:underline"
                  >
                    Ver cobrança
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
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
