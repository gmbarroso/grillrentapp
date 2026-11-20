import type { Resource } from "../../types/Resource"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { useAuth } from "../../context/AuthContext"
import { useAllResources } from "../../hooks/resource/useAllResources"
import LegalAcceptance from "../../components/LegalAcceptance/LegalAcceptance"
import {
  acceptanceFor,
  goToStripe,
  reservationRequest,
  type LegalDocument,
  type ResourcePaymentPolicy,
} from "../../utils/reservationPayments"

interface Settings {
  enabled: boolean
  configured: boolean
  receiver: {
    connected: boolean
    acceptingReservations: boolean
    liveMode: boolean
  } | null
  policies: ResourcePaymentPolicy[]
  documents?: { receiving: LegalDocument | null }
}
export default function ReservationPaymentSettings() {
  const { token } = useAuth()
  const { data: resources } = useAllResources(token || "")
  const [settings, setSettings] = useState<Settings | null>(null),
    [accepted, setAccepted] = useState(false)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("")
  const [resourceId, setResourceId] = useState(""),
    [mode, setMode] = useState("free"),
    [price, setPrice] = useState("100,00")
  const [block, setBlock] = useState("60"),
    [maxMinutes, setMaxMinutes] = useState("120")
  const [advanceDays, setAdvanceDays] = useState("7"),
    [distantHours, setDistantHours] = useState("24"),
    [nearMinutes, setNearMinutes] = useState("30"),
    [buffer, setBuffer] = useState("0")
  const [refundBefore, setRefundBefore] = useState("1440"),
    [refundPercent, setRefundPercent] = useState("100")
  const [receiverStatus, setReceiverStatus] = useState<{
    chargesEnabled: boolean
    payoutsEnabled: boolean
    pixEnabled: boolean
    requirements: string[]
    disabledReason: string | null
  } | null>(null)
  const resource = resources?.find((r: Resource) => r.id === resourceId)
  const reload = async () =>
    setSettings(await reservationRequest<Settings>("settings"))
  useEffect(() => {
    void reload().catch((e) => setError(e.message))
  }, [])
  useEffect(() => {
    const p = settings?.policies.find((p) => p.resourceId === resourceId)
    setMode(p?.pricing.mode || "free")
    setPrice(
      ((p?.pricing.amountCents || 10000) / 100).toFixed(2).replace(".", ","),
    )
    setBlock(String(p?.pricing.blockMinutes || 60))
    setMaxMinutes(String(p?.maxMinutesPerDay || 120))
    setAdvanceDays(
      String((p?.deadline.advanceThresholdMinutes ?? 10080) / 1440),
    )
    setDistantHours(String((p?.deadline.distantPaymentMinutes ?? 1440) / 60))
    setNearMinutes(String(p?.deadline.nearPaymentMinutes ?? 30))
    setBuffer(String(p?.deadline.beforeStartBufferMinutes ?? 0))
    setRefundBefore(String(p?.cancellation.beforeStartMinutes ?? 1440))
    setRefundPercent(String(p?.cancellation.refundPercent ?? 100))
  }, [resourceId, settings])
  const act = async (fn: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    setError("")
    setNotice("")
    try {
      await fn()
      await reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tente novamente.")
    } finally {
      setBusy(false)
    }
  }
  const numeric = (
    label: string,
    value: string,
    setter: (v: string) => void,
  ) => (
    <label className="tw:block tw:space-y-1">
      {label}
      <Input
        type="number"
        min="0"
        value={value}
        onChange={(e) => setter(e.target.value)}
      />
    </label>
  )
  return (
    <main className="tw:mx-auto tw:w-full tw:min-w-0 tw:max-w-4xl tw:break-words tw:space-y-6 tw:p-5">
      <header>
        <h1 className="tw:text-2xl tw:font-bold">Recebimentos de reservas</h1>
        <p className="tw:mt-2 tw:text-muted-foreground">
          Os moradores pagam ao condomínio. A assinatura do Seu.Zé é contratada
          separadamente.
        </p>
      </header>
      <Link to="/reservation-payments" className="tw:text-primary tw:underline">
        Acompanhar reservas e recebimentos
      </Link>
      {error && (
        <p
          role="alert"
          className="tw:rounded-xl tw:bg-destructive/10 tw:p-4 tw:text-destructive"
        >
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="tw:rounded-xl tw:bg-primary/10 tw:p-4">
          {notice}
        </p>
      )}
      {settings?.enabled === false && (
        <p>
          O recebimento de reservas ainda não está habilitado neste ambiente.
        </p>
      )}
      {settings?.enabled && (
        <>
          <section className="tw:space-y-4 tw:rounded-xl tw:border tw:bg-card tw:p-5">
            <h2 className="tw:text-lg tw:font-semibold">Conta do condomínio</h2>
            <p>
              Comissão do Seu.Zé: 1,5% por reserva paga, limitada a R$ 5, além
              das tarifas do processador. Não há comissão em reservas gratuitas.
            </p>
            <p>
              A Stripe solicita os documentos e os dados bancários do recebedor.
              O cadastro e a aprovação dependem da verificação dela.
            </p>
            {settings.receiver && (
              <p>
                {settings.receiver.liveMode
                  ? "Ambiente de produção"
                  : "Ambiente de teste"}{" "}
                ·{" "}
                {settings.receiver.acceptingReservations
                  ? "Novas cobranças habilitadas"
                  : "Novas cobranças desabilitadas"}
              </p>
            )}
            {settings.documents?.receiving ? (
              <LegalAcceptance
                document={settings.documents.receiving}
                accepted={accepted}
                onChange={setAccepted}
                disabled={busy}
                label="Li e aceito as condições de recebimento e declaro ter poderes para representar o condomínio."
              />
            ) : (
              <p>
                Publique as condições de recebimento antes de conectar o
                condomínio.
              </p>
            )}
            <Button
              disabled={busy || !accepted || !settings.documents?.receiving}
              onClick={() =>
                void act(async () => {
                  const result = await reservationRequest<{ url: string }>(
                    "receiver/onboard",
                    {
                      acceptance: acceptanceFor(settings.documents!.receiving!),
                    },
                  )
                  goToStripe(result.url)
                })
              }
            >
              {settings.receiver?.connected
                ? "Continuar cadastro na Stripe"
                : "Conectar conta do condomínio"}
            </Button>
            {settings.receiver?.connected && (
              <div className="tw:flex tw:flex-wrap tw:gap-3">
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void act(async () =>
                      setReceiverStatus(
                        await reservationRequest("receiver/sync", {}),
                      ),
                    )
                  }
                >
                  Verificar pendências
                </Button>
                <Button
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      setReceiverStatus(
                        await reservationRequest("receiver/sync", {
                          enable: true,
                        }),
                      )
                      setNotice(
                        "Novas cobranças habilitadas para os recursos configurados.",
                      )
                    })
                  }
                >
                  Habilitar novas cobranças
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      await reservationRequest("receiver/sync", {
                        enable: false,
                      })
                      setNotice(
                        "Novas cobranças desabilitadas. Pagamentos e devoluções anteriores continuam em acompanhamento.",
                      )
                    })
                  }
                >
                  Pausar novas cobranças
                </Button>
              </div>
            )}
            {receiverStatus && (
              <div className="tw:text-sm">
                <p>
                  Cartão:{" "}
                  {receiverStatus.chargesEnabled ? "habilitado" : "pendente"} ·
                  Repasses:{" "}
                  {receiverStatus.payoutsEnabled ? "habilitados" : "pendentes"}{" "}
                  · Pix:{" "}
                  {receiverStatus.pixEnabled
                    ? "habilitado"
                    : "ative no painel Stripe do condomínio"}
                </p>
                {receiverStatus.requirements.length > 0 && (
                  <p>
                    Há dados ou documentos pendentes. Clique em “Continuar
                    cadastro na Stripe” para concluí-los.
                  </p>
                )}
              </div>
            )}
          </section>
          {settings.configured && (
            <section className="tw:space-y-4 tw:rounded-xl tw:border tw:bg-card tw:p-5">
              <h2 className="tw:text-lg tw:font-semibold">
                Preço e regras por recurso
              </h2>
              <select
                className="tw:w-full tw:min-w-0 tw:max-w-full tw:rounded-lg tw:border tw:bg-background tw:p-3"
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
              >
                <option value="">Selecione um recurso</option>
                {resources?.map((r: Resource) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {resource && (
                <>
                  <label className="tw:block">
                    Cobrança
                    <select
                      className="tw:mt-1 tw:w-full tw:min-w-0 tw:max-w-full tw:rounded-lg tw:border tw:bg-background tw:p-3"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      <option value="free">Gratuito</option>
                      <option
                        value={
                          resource.type === "daily" ? "per_day" : "per_block"
                        }
                      >
                        {resource.type === "daily"
                          ? "Por diária"
                          : "Por bloco de horário"}
                      </option>
                    </select>
                  </label>
                  {mode !== "free" && (
                    <>
                      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
                        <label>
                          Valor em reais
                          <Input
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            inputMode="decimal"
                          />
                        </label>
                        {resource.type === "hourly" &&
                          numeric(
                            "Duração do bloco em minutos",
                            block,
                            setBlock,
                          )}
                      </div>
                      <h3 className="tw:font-semibold">Prazo para pagar</h3>
                      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
                        {numeric(
                          "Antecedência que separa reservas distantes (dias)",
                          advanceDays,
                          setAdvanceDays,
                        )}
                        {numeric(
                          "Prazo para reservas distantes (horas)",
                          distantHours,
                          setDistantHours,
                        )}
                        {numeric(
                          "Prazo para reservas próximas (minutos)",
                          nearMinutes,
                          setNearMinutes,
                        )}
                        {numeric(
                          "Encerrar pagamento antes do início (minutos)",
                          buffer,
                          setBuffer,
                        )}
                      </div>
                      <h3 className="tw:font-semibold">
                        Cancelamento pelo morador
                      </h3>
                      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
                        {numeric(
                          "Antecedência mínima para devolução (minutos)",
                          refundBefore,
                          setRefundBefore,
                        )}
                        {numeric(
                          "Percentual de devolução dentro do prazo",
                          refundPercent,
                          setRefundPercent,
                        )}
                      </div>
                      <p className="tw:text-sm tw:text-muted-foreground">
                        Fora desse prazo não há devolução automática.
                        Cancelamento administrativo solicita devolução integral.
                        Direitos legais permanecem preservados; pedidos
                        excepcionais devem ser atendidos pela administração.
                      </p>
                    </>
                  )}
                  {resource.type === "hourly" &&
                    numeric(
                      "Limite total de minutos por morador/dia",
                      maxMinutes,
                      setMaxMinutes,
                    )}
                  <p className="tw:text-sm tw:text-muted-foreground">
                    As alterações valem para novas reservas. Preços e condições
                    já aceitos permanecem preservados.
                  </p>
                  <Button
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        if (
                          mode !== "free" &&
                          !/^\d{1,6}([,.]\d{1,2})?$/.test(price)
                        )
                          throw new Error(
                            "Informe um preço válido, como 100,00.",
                          )
                        const amountCents = Math.round(
                          Number(price.replace(",", ".")) * 100,
                        )
                        await reservationRequest(`resources/${resourceId}`, {
                          pricing:
                            mode === "free"
                              ? { mode }
                              : {
                                  mode,
                                  amountCents,
                                  ...(mode === "per_block"
                                    ? { blockMinutes: Number(block) }
                                    : {}),
                                },
                          deadline: {
                            advanceThresholdMinutes: Number(advanceDays) * 1440,
                            distantPaymentMinutes: Number(distantHours) * 60,
                            nearPaymentMinutes: Number(nearMinutes),
                            beforeStartBufferMinutes: Number(buffer),
                          },
                          cancellation: {
                            beforeStartMinutes: Number(refundBefore),
                            refundPercent: Number(refundPercent),
                          },
                          maxMinutesPerDay: Number(maxMinutes),
                        })
                        setNotice("Regras salvas para novas reservas.")
                      })
                    }
                  >
                    Salvar regras do recurso
                  </Button>
                </>
              )}
            </section>
          )}
        </>
      )}
    </main>
  )
}
