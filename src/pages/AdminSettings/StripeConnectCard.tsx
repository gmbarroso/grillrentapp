import { ChevronRight, CreditCard } from 'lucide-react'
import { Link } from 'react-router-dom'
import useSWR from 'swr'
import { useAuth } from '../../context/AuthContext'
import { reservationRequest } from '../../utils/reservationPayments'
import { Card } from '../../components/ui/card'
import { styles } from './AdminSettings.styles'

interface ConnectionSettings {
  enabled: boolean
  receiver: {
    connected: boolean
    acceptingReservations: boolean
    liveMode: boolean
  } | null
}

export function StripeConnectCard() {
  const { user } = useAuth()
  const { data, error, mutate } = useSWR<ConnectionSettings>(
    user?.id ? ['stripe-connect-settings', user.id] : null,
    () => reservationRequest('settings'),
    { revalidateOnFocus: true, refreshInterval: 30000 },
  )
  const linked = !!data?.receiver?.connected
  const enabled = linked && !!data?.receiver?.acceptingReservations
  const label = error
    ? 'Consulta indisponível'
    : !data
      ? 'Consultando…'
      : !data.enabled
        ? 'Indisponível neste ambiente'
        : !linked
          ? 'Não conectado'
          : enabled
            ? 'Cobranças habilitadas'
            : 'Conta vinculada'
  const color = error
    ? 'unavailable'
    : !data
      ? 'loading'
      : !data.enabled
        ? 'soon'
        : !linked
          ? 'disconnected'
          : enabled
            ? 'connected'
            : 'warning'
  return (
    <Card
      as="article"
      className={styles('settings-card active')}
      aria-labelledby="stripe-connect-card-title"
    >
      <div className={styles('settings-card-head')}>
        <span className={styles('settings-icon blue')}>
          <CreditCard size={15} aria-hidden="true" />
        </span>
        <small className={styles(`status-chip ${color}`)}>{label}</small>
      </div>
      <h3 id="stripe-connect-card-title">Stripe Connect</h3>
      <p>
        {linked && !enabled && !error
          ? 'Conclua o cadastro na Stripe e verifique as pendências para liberar os recebimentos de reservas.'
          : 'Configure a conta de recebimentos do condomínio na Stripe para receber os pagamentos das reservas.'}
      </p>
      {data?.receiver && (
        <p className="tw:text-xs">
          {data.receiver.liveMode
            ? 'Ambiente de produção'
            : 'Ambiente de teste'}
        </p>
      )}
      {error && (
        <button
          type="button"
          className="tw:mb-2 tw:self-start tw:text-sm tw:text-primary tw:underline"
          onClick={() => void mutate()}
        >
          Tentar consultar novamente
        </button>
      )}
      <Link
        to="/admin/settings/stripe-connect"
        className={styles('settings-link')}
      >
        {data && !data.enabled
          ? 'Ver configuração'
          : linked
            ? 'Gerenciar Stripe Connect'
            : 'Configurar Stripe Connect'}
        <ChevronRight size={14} aria-hidden="true" />
      </Link>
    </Card>
  )
}
