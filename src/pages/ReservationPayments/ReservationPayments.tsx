import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import LegalAcceptance from "../../components/LegalAcceptance/LegalAcceptance"
import { useAuth } from "../../context/AuthContext"
import { isLocalPaymentDemoLink } from '../../utils/localPaymentDemo'
import {
  acceptanceFor,
  zonedReservationInstant,
  goToStripe,
  money,
  reservationRequest,
  type LegalDocument,
  type PaidReservation,
  type ResourcePaymentPolicy,
} from "../../utils/reservationPayments"

const status: Record<string, string> = {
  pending_payment: "Aguardando pagamento",
  processing: "Processando pagamento",
  confirmed: "Confirmada",
  expired: "Prazo encerrado",
  canceled: "Cancelada",
  paid: "Pago",
  pending: "Pendente",
  refund_pending: "Reembolso em andamento",
  refunded: "Reembolsado",
  refund_failed: "Reembolso requer atendimento",
  partially_refunded: "Reembolso parcial",
  disputed: "Pagamento em contestação",
}

export default function ReservationPayments() {
  const { user } = useAuth()
  const [rows, setRows] = useState<PaidReservation[]>([])
  const [policies, setPolicies] = useState<ResourcePaymentPolicy[]>([])
  const [document, setDocument] = useState<LegalDocument | null>(null)
  const [resourceId, setResourceId] = useState(
    () => new URLSearchParams(window.location.search).get("resource") || "",
  )
  const [timeZone, setTimeZone] = useState("America/Sao_Paulo")
  const [filter, setFilter] = useState("all")
  const [day, setDay] = useState("")
  const [start, setStart] = useState("08:00"),
    [end, setEnd] = useState("09:00")
  const [accepted, setAccepted] = useState(false),
    [busy, setBusy] = useState(false)
  const [error, setError] = useState(""),
    [enabled, setEnabled] = useState<boolean | null>(null)
  const [quote, setQuote] = useState<{
    quoteHash: string
    quote: { amountCents: number; paymentDueAt: string }
    cancellation: ResourcePaymentPolicy["cancellation"]
  } | null>(null)
  const [, tick] = useState(0)
  const key = useRef<{ payload: string; value: string } | null>(null)
  const date = (value: string) =>
    new Date(value).toLocaleString("pt-BR", { timeZone })
  const selected = policies.find((p) => p.resourceId === resourceId)
  useEffect(() => {
    if (selected?.pricing.mode !== 'per_block') return
    const [hour, minute] = start.split(":").map(Number)
    const minutes = hour * 60 + minute + (selected.pricing.blockMinutes || 60)
    if (minutes < 1440) setEnd(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`)
  }, [selected?.resourceId, selected?.pricing.blockMinutes, start])
  const reload = useCallback(async () => {
    const [list, catalog] = await Promise.all([
      reservationRequest<{ enabled: boolean; data: PaidReservation[] }>(
        "reservations",
      ),
      reservationRequest<{
        enabled: boolean
        policies: ResourcePaymentPolicy[]
        timeZone: string
        document: LegalDocument | null
      }>("catalog"),
    ])
    setTimeZone(catalog.timeZone)
    setRows(list.data)
    setEnabled(catalog.enabled)
    setPolicies(catalog.policies.filter((p) => p.pricing.mode !== "free"))
    setDocument(catalog.document)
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
  useEffect(() => {
    setQuote(null)
    setAccepted(false)
  }, [resourceId, day, start, end, document?.sha256])
  const action = async (fn: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      await fn()
      await reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tente novamente.")
    } finally {
      setBusy(false)
    }
  }
  const interval = () => {
    if (!day || !selected) throw new Error("Escolha o recurso e a data.")
    const startTime = zonedReservationInstant(
      day,
      selected.type === "daily" ? "00:00" : start,
      timeZone,
    )
    const nextDay = new Date(new Date(`${day}T00:00:00Z`).getTime() + 86400000)
      .toISOString()
      .slice(0, 10)
    const endTime =
      selected.type === "daily"
        ? zonedReservationInstant(nextDay, "00:00", timeZone)
        : zonedReservationInstant(day, end, timeZone)
    return {
      resourceId,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
    }
  }
  const reserve = () =>
    action(async () => {
      if (!document || !accepted || !quote)
        throw new Error("Confira o preço e aceite as condições.")
      const body = {
        ...interval(),
        quoteHash: quote.quoteHash,
        acceptance: acceptanceFor(document),
      }
      const payload = JSON.stringify(body)
      if (key.current?.payload !== payload)
        key.current = { payload, value: crypto.randomUUID() }
      const result = await reservationRequest<PaidReservation>(
        "reservations",
        body,
        key.current.value,
      )
      setQuote(null)
      setAccepted(false)
      await reload()
      const checkout = await reservationRequest<{ url: string }>(
        `reservations/${result.id}/checkout`,
        {},
      )
      goToStripe(checkout.url)
    })
  return (
    <main className="tw:mx-auto tw:w-full tw:min-w-0 tw:max-w-5xl tw:break-words tw:space-y-6 tw:p-5">
      <header>
        <h1 className="tw:text-2xl tw:font-bold">
          {user?.role === "admin"
            ? "Reservas e recebimentos"
            : "Pagamento de reservas"}
        </h1>
        <p className="tw:mt-2 tw:text-muted-foreground">
          Confira suas reservas, o prazo para pagar e a confirmação do
          condomínio.
        </p>
      </header>
      <Link to="/mybookeddates" className="tw:text-primary tw:underline">
        Voltar para minhas reservas
      </Link>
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
      {enabled && policies.length > 0 && (
        <section className="tw:space-y-4 tw:rounded-xl tw:border tw:bg-card tw:p-5">
          <h2 className="tw:text-lg tw:font-semibold">
            Reservar um recurso com pagamento
          </h2>
          <label className="tw:block">
            Recurso
            <select
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              className="tw:mt-1 tw:block tw:w-full tw:min-w-0 tw:max-w-full tw:rounded-lg tw:border tw:bg-background tw:p-3"
            >
              <option value="">Selecione</option>
              {policies.map((p) => (
                <option key={p.resourceId} value={p.resourceId}>
                  {p.name} — {money(p.pricing.amountCents || 0)} /{" "}
                  {p.type === "daily" ? "dia" : `${p.pricing.blockMinutes} min`}
                </option>
              ))}
            </select>
          </label>
          <div className="tw:grid tw:gap-4 tw:sm:grid-cols-3">
            <label>
              Data
              <Input
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
              />
            </label>
            {selected?.type === "hourly" && (
              <>
                <label>
                  Início
                  <Input
                    type="time"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </label>
                <label>
                  Fim
                  <Input
                    type="time"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </label>
              </>
            )}
          </div>
          <p className="tw:text-sm tw:text-muted-foreground">
            Fuso do condomínio: {timeZone}. O horário fica reservado
            temporariamente após a confirmação abaixo. A reserva só é confirmada
            depois do pagamento.
          </p>
          <Button
            disabled={busy || !selected || !day}
            onClick={() =>
              void action(async () => {
                setAccepted(false)
                setQuote(await reservationRequest("quote", interval()))
              })
            }
          >
            Consultar valor e condições
          </Button>
          {quote && (
            <div className="tw:space-y-4">
              <p className="tw:font-semibold">
                Total: {money(quote.quote.amountCents)}
              </p>
              <p>
                Prazo previsto: {date(quote.quote.paymentDueAt)}. O prazo
                definitivo é informado ao criar a reserva.
              </p>
              <p>
                Cancelamento pelo morador: devolução de{" "}
                {quote.cancellation.refundPercent}% com pelo menos{" "}
                {quote.cancellation.beforeStartMinutes} minutos de antecedência.
                Fora desse prazo, não há devolução automática; direitos legais e
                pedidos de atendimento permanecem preservados.
              </p>
              {document ? (
                <LegalAcceptance
                  document={document}
                  accepted={accepted}
                  onChange={setAccepted}
                  disabled={busy}
                  label="Li e aceito as condições desta reserva e sua política de pagamento e cancelamento."
                />
              ) : (
                <p>As condições de contratação ainda não foram publicadas.</p>
              )}
              <Button
                disabled={busy || !accepted || !document}
                onClick={() => void reserve()}
              >
                Reservar e ir para pagamento
              </Button>
            </div>
          )}
        </section>
      )}
      <section className="tw:space-y-4">
        <h2 className="tw:text-xl tw:font-semibold">
          Histórico de reservas com pagamento
        </h2>
        <p className="tw:text-sm tw:text-muted-foreground">
          Até 100 reservas mais recentes. A confirmação vem do servidor; voltar
          do checkout não comprova pagamento.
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
              filter === "all" ||
              row.state === filter ||
              row.financialState === filter,
          )
          .map((row) => {
            const remaining = Math.max(
              0,
              Math.ceil((new Date(row.dueAt).getTime() - Date.now()) / 60000),
            )
            const expired = row.state === "pending_payment" && remaining === 0
            return (
              <article
                key={row.id}
                className="tw:space-y-3 tw:rounded-xl tw:border tw:bg-card tw:p-5"
              >
                <div className="tw:flex tw:flex-wrap tw:justify-between tw:gap-3">
                  <h3 className="tw:font-semibold">
                    {row.resourceName || "Reserva"}
                  </h3>
                  <strong>{money(row.amountCents)}</strong>
                </div>
                <p>
                  {row.residentName &&
                    `${row.residentName} · Apt. ${row.apartment} · Bloco ${row.block} · `}
                  {date(row.startTime)} — {date(row.endTime)}
                </p>
                <p>
                  {expired ? status.expired : status[row.state] || row.state} ·{" "}
                  {status[row.financialState] || row.financialState}
                </p>
                {row.state === "pending_payment" && (
                  <p>
                    {expired
                      ? "O prazo terminou. Atualize a reserva antes de tentar novamente."
                      : `Pague até ${date(row.dueAt)} · faltam ${remaining} minutos`}
                  </p>
                )}
                {row.refundedCents > 0 && (
                  <p>Devolvido: {money(row.refundedCents)}</p>
                )}
                {user?.role === "admin" && (
                  <p className="tw:text-sm">
                    Comissão original: {money(row.applicationFeeCents)} ·
                    Processamento:{" "}
                    {row.processingFeeCents === null
                      ? "Aguardando informação"
                      : money(row.processingFeeCents)}{" "}
                    · Valor original após tarifas:{" "}
                    {row.processingFeeCents === null
                      ? "Aguardando informação"
                      : money(
                          row.amountCents -
                            row.applicationFeeCents -
                            row.processingFeeCents,
                        )}
                    . Não representa repasse bancário.
                  </p>
                )}
                <div className="tw:flex tw:flex-wrap tw:gap-3">
                  {row.state === "pending_payment" &&
                    !expired &&
                    (user?.role !== "admin" || row.userId === user.id) && (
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
                        Pagar reserva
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
                  {["pending_payment", "processing", "confirmed"].includes(
                    row.state,
                  ) && (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Cancelar esta reserva? ${user?.role === "admin" ? "O cancelamento administrativo solicita devolução integral." : "A devolução segue as condições aceitas na reserva."}`,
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
                  {user?.role === "admin" &&
                    row.amountCents > row.refundedCents &&
                    ["paid", "partially_refunded", "refund_failed"].includes(
                      row.financialState,
                    ) && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              "Cancelar esta reserva e devolver integralmente o saldo pago ainda não reembolsado?",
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
                    (/^https:\/\/pay\.stripe\.com\//.test(row.receiptUrl) || isLocalPaymentDemoLink(row.receiptUrl)) && (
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
