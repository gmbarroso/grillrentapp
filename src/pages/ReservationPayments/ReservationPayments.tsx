import { useReservationPaymentCatalog } from '../../hooks/booking/useReservationPaymentCatalog'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { useAuth } from '../../context/AuthContext'
import { isLocalPaymentDemoLink } from '../../utils/localPaymentDemo'
import {
  goToStripe,
  money,
  reservationRequest,
  type PaidReservation,
} from '../../utils/reservationPayments'

const status: Record<string, string> = {
  pending_payment: 'Aguardando pagamento',
  processing: 'Aguardando aprovação',
  confirmed: 'Confirmada',
  expired: 'Prazo encerrado',
  canceled: 'Cancelada',
  paid: 'Pago',
  pending: 'Pendente',
  refund_pending: 'Reembolso em andamento',
  refunded: 'Reembolsado',
  refund_failed: 'Reembolso requer atendimento',
  partially_refunded: 'Reembolso parcial',
  disputed: 'Pagamento em contestação',
}

export default function ReservationPayments() {
  const { user } = useAuth()
  const [rows, setRows] = useState<PaidReservation[]>([])
  const { data: catalog } = useReservationPaymentCatalog()
  const timeZone = catalog?.timeZone || 'America/Sao_Paulo'
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [params] = useSearchParams()
  const highlighted = params.get('reservation')
  const returnedRow = rows.find((row) => row.id === highlighted)
  const [, tick] = useState(0)
  const date = (value: string) =>
    new Date(value).toLocaleString('pt-BR', { timeZone })
  const reload = useCallback(async () => {
    const list = await reservationRequest<{
      enabled: boolean
      data: PaidReservation[]
    }>('reservations')
    setRows(list.data)
    setEnabled(list.enabled)
  }, [])
  useEffect(() => {
    void reload().catch((e) => setError(e.message))
    const timer = window.setInterval(() => void reload().catch(() => {}), 15000)
    return () => window.clearInterval(timer)
  }, [reload])
  useEffect(() => {
    const timer = window.setInterval(() => tick((x) => x + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const action = async (fn: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await fn()
      await reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Tente novamente.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="tw:mx-auto tw:w-full tw:min-w-0 tw:max-w-5xl tw:break-words tw:space-y-6 tw:p-5">
      <header>
        <h1 className="tw:text-2xl tw:font-bold">
          {user?.role === 'admin'
            ? 'Reservas e recebimentos'
            : 'Histórico de reservas com pagamento'}
        </h1>
        <p className="tw:mt-2 tw:text-muted-foreground">
          Confira suas reservas, o prazo para pagar e a confirmação do
          condomínio.
        </p>
      </header>
      <Link to="/mybookeddates" className="tw:text-primary tw:underline">
        Voltar para minhas reservas
      </Link>
      {params.get('payment') === 'incomplete' &&
        returnedRow &&
        !['confirmed', 'processing'].includes(returnedRow.state) && (
          <p role="alert" className="tw:rounded-xl tw:bg-destructive/10 tw:p-4">
            O pagamento não foi concluído. Sua tentativa de reserva está no
            histórico abaixo. Confira a situação e tente novamente enquanto o
            prazo estiver válido.
          </p>
        )}
      {params.get('payment') === 'unverified' &&
        returnedRow?.state !== 'confirmed' && (
          <p role="status" className="tw:rounded-xl tw:border tw:p-4">
            Ainda não foi possível consultar a confirmação. Atualize a situação
            da reserva antes de tentar pagar novamente.
          </p>
        )}
      {error && (
        <p
          role="alert"
          className="tw:rounded-xl tw:bg-destructive/10 tw:p-4 tw:text-destructive"
        >
          {error}
        </p>
      )}
      {enabled === false && (
        <p>
          O pagamento de reservas ainda não está disponível neste ambiente. Suas
          reservas atuais continuam no fluxo habitual.
        </p>
      )}
      <section className="tw:space-y-4">
        <h2 className="tw:text-xl tw:font-semibold">
          {user?.role === 'admin'
            ? 'Reservas e recebimentos do condomínio'
            : 'Suas reservas e tentativas de pagamento'}
        </h2>
        <p className="tw:text-sm tw:text-muted-foreground">
          Acompanhe a confirmação, os pagamentos e as devoluções das suas 100
          reservas mais recentes.
        </p>
        {rows.length === 0 && <p>Nenhuma reserva com pagamento encontrada.</p>}
        <label className="tw:block">
          Filtrar situação
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="tw:mt-2 tw:block tw:w-full tw:min-w-0 tw:max-w-full tw:rounded-lg tw:border tw:bg-background tw:p-2"
          >
            <option value="all">Todas</option>
            {Object.entries(status).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {rows
          .filter(
            (row) =>
              filter === 'all' ||
              row.state === filter ||
              row.financialState === filter,
          )
          .map((row) => {
            const remaining = Math.max(
              0,
              Math.ceil((new Date(row.dueAt).getTime() - Date.now()) / 60000),
            )
            const expired = row.state === 'pending_payment' && remaining === 0
            return (
              <article
                key={row.id}
                id={`reservation-${row.id}`}
                data-highlighted={highlighted === row.id || undefined}
                className="tw:space-y-3 tw:rounded-xl tw:border tw:bg-card tw:p-5 tw:data-[highlighted=true]:border-primary"
              >
                <div className="tw:flex tw:flex-wrap tw:justify-between tw:gap-3">
                  <h3 className="tw:font-semibold">
                    {row.resourceName || 'Reserva'}
                  </h3>
                  <strong>{money(row.amountCents)}</strong>
                </div>
                <p>
                  {row.residentName &&
                    `${row.residentName} · Apt. ${row.apartment} · Bloco ${row.block} · `}
                  {date(row.startTime)} — {date(row.endTime)}
                </p>
                <p>
                  {expired
                    ? status.expired
                    : row.paymentFailed && row.state === 'pending_payment'
                      ? 'Pagamento não concluído'
                      : status[row.state] || row.state}{' '}
                  · {status[row.financialState] || row.financialState}
                </p>
                {row.state === 'pending_payment' && (
                  <p>
                    {expired
                      ? 'O prazo terminou. Atualize a reserva antes de tentar novamente.'
                      : `Pague até ${date(row.dueAt)} · faltam ${remaining} minutos`}
                  </p>
                )}
                {row.refundedCents > 0 && (
                  <p>Devolvido: {money(row.refundedCents)}</p>
                )}
                {user?.role === 'admin' && (
                  <p className="tw:text-sm">
                    Comissão original: {money(row.applicationFeeCents)} ·
                    Processamento:{' '}
                    {row.processingFeeCents === null
                      ? 'Aguardando informação'
                      : money(row.processingFeeCents)}{' '}
                    · Valor original após tarifas:{' '}
                    {row.processingFeeCents === null
                      ? 'Aguardando informação'
                      : money(
                          row.amountCents -
                            row.applicationFeeCents -
                            row.processingFeeCents,
                        )}
                    . Não representa repasse bancário.
                  </p>
                )}
                <div className="tw:flex tw:flex-wrap tw:gap-3">
                  {row.state === 'pending_payment' &&
                    !expired &&
                    (user?.role !== 'admin' || row.userId === user.id) && (
                      <Button
                        disabled={busy}
                        onClick={() =>
                          void action(async () => {
                            const result = await reservationRequest<{
                              url: string
                            }>(`reservations/${row.id}/checkout`, {})
                            goToStripe(result.url)
                          })
                        }
                      >
                        {row.paymentFailed ||
                        (params.get('payment') === 'incomplete' &&
                          highlighted === row.id)
                          ? 'Tentar novamente'
                          : 'Pagar reserva'}
                      </Button>
                    )}
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      void action(async () => {
                        await reservationRequest(
                          `reservations/${row.id}/sync`,
                          {},
                        )
                      })
                    }
                  >
                    Atualizar situação
                  </Button>
                  {['pending_payment', 'processing', 'confirmed'].includes(
                    row.state,
                  ) && (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Cancelar esta reserva? ${user?.role === 'admin' ? 'O cancelamento administrativo solicita devolução integral.' : 'A devolução segue as condições aceitas na reserva.'}`,
                          )
                        )
                          void action(async () => {
                            await reservationRequest(
                              `reservations/${row.id}/cancel`,
                              {},
                            )
                          })
                      }}
                    >
                      Cancelar reserva
                    </Button>
                  )}
                  {user?.role === 'admin' &&
                    row.amountCents > row.refundedCents &&
                    ['paid', 'partially_refunded', 'refund_failed'].includes(
                      row.financialState,
                    ) && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              'Cancelar esta reserva e devolver integralmente o saldo pago ainda não reembolsado?',
                            )
                          )
                            void action(async () => {
                              await reservationRequest(
                                `reservations/${row.id}/refund`,
                                {},
                              )
                            })
                        }}
                      >
                        Devolver saldo ao morador
                      </Button>
                    )}
                  {row.receiptUrl &&
                    (/^https:\/\/pay\.stripe\.com\//.test(row.receiptUrl) ||
                      isLocalPaymentDemoLink(row.receiptUrl)) && (
                      <a
                        href={row.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="tw:text-primary tw:underline"
                      >
                        Comprovante
                      </a>
                    )}
                  <details className="tw:w-full tw:text-sm">
                    <summary>
                      Condições aceitas · {row.conditions.version}
                    </summary>
                    <div className="tw:mt-3 tw:whitespace-pre-wrap">
                      {row.conditions.text}
                    </div>
                  </details>
                </div>
              </article>
            )
          })}
      </section>
    </main>
  )
}
