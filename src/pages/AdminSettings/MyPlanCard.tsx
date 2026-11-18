import { ChevronRight, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/card'
import { billingDate } from '../../hooks/billing/billing-api'
import { formatMoney } from '../SignUp/signupData'
import type { OrganizationSettings } from '../../types/Organization'
import { styles } from './AdminSettings.styles'

export function MyPlanCard({
  organization,
}: {
  organization?: OrganizationSettings
}) {
  const status = organization?.subscriptionStatus
  // Only explicit self-onboarding states participate; existing/older organizations stay unchanged.
  if (
    !organization ||
    !status ||
    ![
      'pending_verification',
      'trialing',
      'trial_expired',
      'active',
      'past_due',
      'suspended',
    ].includes(status)
  )
    return null
  const label = organization.cancelAtPeriodEnd
    ? 'Sem renovação'
    : status === 'active'
      ? 'Ativo'
      : status === 'trialing'
        ? 'Em teste'
        : status === 'past_due'
          ? 'Pagamento pendente'
          : status === 'trial_expired'
            ? 'Teste encerrado'
            : status === 'pending_verification'
              ? 'Confirmar e-mail'
              : 'Regularizar'
  const color =
    status === 'active' && !organization.cancelAtPeriodEnd
      ? 'connected'
      : status === 'suspended'
        ? 'disconnected'
        : 'warning'
  const date = organization.cancelAtPeriodEnd
    ? organization.paidUntil
      ? `Acesso até ${billingDate(organization.paidUntil)}.`
      : 'A renovação está cancelada.'
    : status === 'past_due' || status === 'suspended'
      ? organization.graceEndsAt
        ? `Regularize até ${billingDate(organization.graceEndsAt)}.`
        : 'Consulte as cobranças para regularizar.'
      : organization.nextBillingAt
        ? `${status === 'trialing' ? 'Primeira cobrança' : 'Renova em'} ${billingDate(organization.nextBillingAt)}.`
        : status === 'trialing' && organization.trialEndsAt
          ? `Teste até ${billingDate(organization.trialEndsAt)}.`
          : 'Consulte sua assinatura e o histórico de pagamentos.'
  return (
    <Card
      as="article"
      className={styles('settings-card active')}
      aria-labelledby="my-plan-card-title"
    >
      <div className={styles('settings-card-head')}>
        <span className={styles('settings-icon blue')}>
          <CreditCard size={15} aria-hidden="true" />
        </span>
        <small className={styles(`status-chip ${color}`)}>{label}</small>
      </div>
      <h3 id="my-plan-card-title">Meu plano</h3>
      <p>
        <span className="tw:font-medium tw:text-foreground">
          {organization.planName || 'Assinatura do Seu.Zé'}
        </span>
        {organization.amountCents != null && organization.billingCycle && (
          <>
            {' '}
            · {formatMoney(organization.amountCents / 100)}/
            {organization.billingCycle === 'annual' ? 'ano' : 'mês'}
          </>
        )}
        <span className="tw:mt-1 tw:block">{date}</span>
      </p>
      <Link to="/admin/plans" className={styles('settings-link')}>
        Gerenciar plano <ChevronRight size={14} aria-hidden="true" />
      </Link>
    </Card>
  )
}
