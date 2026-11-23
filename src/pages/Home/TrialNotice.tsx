import { useAuth } from '../../context/AuthContext'
import { CalendarClock } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrganizationSettings } from '../../hooks/organization/useOrganizationSettings'
import { getTrialState } from './trial-state'

export function TrialNotice() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { organization } = useOrganizationSettings()
  const [, setTick] = useState(0)
  const anchor = useMemo(
    () => ({
      server: organization?.serverTime
        ? Date.parse(organization.serverTime)
        : Date.now(),
      local: performance.now(),
    }),
    [organization?.serverTime],
  )
  useEffect(() => {
    const timer = window.setInterval(
      () => setTick((value) => value + 1),
      60_000,
    )
    return () => window.clearInterval(timer)
  }, [])
  if (!isAdmin) {
    const status = organization?.subscriptionStatus
    const trialExpired =
      !!organization?.trialEndsAt &&
      status === 'trialing' &&
      getTrialState(
        organization.trialEndsAt,
        anchor.server + performance.now() - anchor.local,
      )?.expired
    if (
      !organization ||
      !['trialing', 'trial_expired', 'past_due', 'suspended'].includes(
        status ?? '',
      ) ||
      !(
        organization.canWrite === false ||
        status === 'trial_expired' ||
        status === 'suspended' ||
        trialExpired
      )
    )
      return null
    return (
      <section
        aria-label="Situação da assinatura"
        className="tw:mb-6 tw:space-y-1 tw:rounded-xl tw:border tw:border-warning/40 tw:bg-warning/10 tw:p-4"
      >
        <p className="tw:font-semibold">
          A assinatura do condomínio precisa ser regularizada
        </p>
        <p className="tw:text-sm tw:text-muted-foreground">
          Entre em contato com seu síndico ou com a administração do condomínio
          para liberar novas reservas e demais operações. Seus dados continuam
          disponíveis para consulta.
        </p>
      </section>
    )
  }
  if (
    organization &&
    ['past_due', 'suspended'].includes(organization.subscriptionStatus ?? '')
  ) {
    return (
      <section
        aria-label="Situação da assinatura"
        className="tw:mb-6 tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-4 tw:rounded-xl tw:border tw:border-warning/40 tw:bg-warning/10 tw:p-4"
      >
        <div>
          <p className="tw:font-semibold">
            {organization.canWrite === false
              ? 'Regularize a assinatura do condomínio para continuar'
              : 'Não conseguimos confirmar a renovação'}
          </p>
          <p className="tw:text-sm tw:text-muted-foreground">
            {organization.canWrite === false
              ? 'Seus dados continuam disponíveis para consulta.'
              : 'Atualize seu cartão ou consulte a cobrança para manter seu acesso.'}
          </p>
        </div>
        <Link
          to="/admin/plans"
          className="tw:text-sm tw:font-semibold tw:text-primary tw:hover:underline"
        >
          Gerenciar assinatura
        </Link>
      </section>
    )
  }
  // Só cadastros com um estado explícito de assinatura entram neste widget.
  // Organizações existentes (legacy) ou respostas antigas sem status ficam fora.
  if (
    !organization ||
    !['pending_verification', 'trialing', 'trial_expired'].includes(
      organization.subscriptionStatus ?? '',
    )
  )
    return null
  if (organization.subscriptionStatus === 'pending_verification')
    return (
      <section className="tw:mb-6 tw:rounded-xl tw:border tw:border-warning/40 tw:bg-warning/10 tw:p-4">
        <p className="tw:font-semibold">
          Confirme seu e-mail para ativar o condomínio.
        </p>
        <Link
          to="/signup/verify"
          className="tw:text-sm tw:font-semibold tw:text-primary tw:hover:underline"
        >
          Reenviar confirmação
        </Link>
      </section>
    )
  if (!organization.trialEndsAt) return null
  const state = getTrialState(
    organization.trialEndsAt,
    anchor.server + performance.now() - anchor.local,
  )
  if (!state) return null
  const time =
    state.days > 0
      ? `${state.days} ${state.days === 1 ? 'dia' : 'dias'} e ${state.hours}h`
      : state.hours > 0
        ? `${state.hours}h e ${state.minutes}min`
        : `${state.minutes}min`
  return (
    <section
      className={`tw:mb-6 tw:flex tw:flex-wrap tw:items-center tw:gap-4 tw:rounded-xl tw:border tw:p-4 ${state.urgent ? 'tw:border-warning/40 tw:bg-warning/10' : 'tw:border-primary/25 tw:bg-primary/5'}`}
      aria-label="Período de teste"
    >
      <CalendarClock
        className="tw:size-6 tw:shrink-0 tw:text-primary"
        aria-hidden="true"
      />
      <div className="tw:min-w-0 tw:flex-1 tw:basis-64 tw:space-y-2">
        <p className="tw:font-semibold">
          {state.expired
            ? 'Seu teste grátis terminou'
            : `Seu teste grátis termina em ${time}`}
        </p>
        <p className="tw:text-sm tw:text-muted-foreground">
          {organization.planName ? `Plano ${organization.planName}. ` : ''}
          {state.expired
            ? 'Seus dados continuam disponíveis para consulta. Escolha um plano para continuar.'
            : organization.hasBillingSubscription
              ? organization.cancelAtPeriodEnd
                ? 'Renovação cancelada. Seu teste continua até a data original.'
                : 'Cartão cadastrado. A primeira cobrança acontece após o teste.'
              : 'Conheça os planos para continuar depois dos 15 dias grátis.'}
        </p>
        <progress
          value={state.progress}
          max={100}
          aria-label="Tempo de teste utilizado"
          className="tw:h-1.5 tw:w-full tw:max-w-sm tw:appearance-none tw:overflow-hidden tw:rounded-full tw:[&::-webkit-progress-bar]:bg-primary/10 tw:[&::-webkit-progress-value]:bg-primary tw:[&::-moz-progress-bar]:bg-primary"
        />
      </div>
      <Link
        to="/admin/plans"
        className="tw:inline-flex tw:items-center tw:justify-center tw:rounded-lg tw:bg-primary tw:px-4 tw:py-3 tw:text-sm tw:font-semibold tw:text-primary-foreground tw:no-underline tw:hover:brightness-95"
      >
        {organization.hasBillingSubscription
          ? 'Gerenciar assinatura'
          : 'Ver planos e contratar'}
      </Link>
    </section>
  )
}
