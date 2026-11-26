import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { NativeSelect } from "../../components/ui/native-select";
import { Textarea } from "../../components/ui/textarea";
import type { Resource } from "../../types/Resource";
import type { ResourcePaymentPolicy } from "../../utils/reservationPayments";

export interface ResourceEditorPayload {
  name: string;
  type: "hourly" | "daily";
  description: string;
  paymentPolicy?: Pick<
    ResourcePaymentPolicy,
    "pricing" | "deadline" | "cancellation" | "maxMinutesPerDay"
  >;
}
export default function ResourceEditor({
  resource,
  policy,
  paymentsAvailable,
  connected,
  busy,
  onSave,
  onCancel,
}: {
  resource: Resource | null;
  policy?: ResourcePaymentPolicy;
  paymentsAvailable: boolean;
  connected: boolean;
  busy: boolean;
  onSave: (body: ResourceEditorPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(resource?.name || "");
  const [type, setType] = useState<"hourly" | "daily">(
    resource?.type || "hourly",
  );
  const [description, setDescription] = useState(resource?.description || "");
  const [paid, setPaid] = useState(!!policy && policy.pricing.mode !== "free");
  const [price, setPrice] = useState(
    ((policy?.pricing.amountCents || 10000) / 100).toFixed(2).replace(".", ","),
  );
  const [block, setBlock] = useState(
    String(policy?.pricing.blockMinutes || 60),
  );
  const [maxMinutes, setMaxMinutes] = useState(
    String(policy?.maxMinutesPerDay || 120),
  );
  const [advanceDays, setAdvanceDays] = useState(
    String((policy?.deadline.advanceThresholdMinutes ?? 10080) / 1440),
  );
  const [distantHours, setDistantHours] = useState(
    String((policy?.deadline.distantPaymentMinutes ?? 1440) / 60),
  );
  const [nearMinutes, setNearMinutes] = useState(
    String(policy?.deadline.nearPaymentMinutes ?? 30),
  );
  const [buffer, setBuffer] = useState(
    String(policy?.deadline.beforeStartBufferMinutes ?? 0),
  );
  const [refundHours, setRefundHours] = useState(
    String((policy?.cancellation.beforeStartMinutes ?? 1440) / 60),
  );
  const [refundPercent, setRefundPercent] = useState(
    String(policy?.cancellation.refundPercent ?? 100),
  );
  const [error, setError] = useState("");
  const number = (
    value: string,
    label: string,
    min: number,
    max: number,
    multiplier = 1,
  ) => {
    if (!value.trim()) throw new Error(`Informe ${label}.`);
    const parsed = Number(value) * multiplier;
    if (!Number.isInteger(parsed) || parsed < min || parsed > max)
      throw new Error(`Confira ${label}.`);
    return parsed;
  };
  const submit = async () => {
    if (busy) return;
    try {
      setError("");
      if (!name.trim()) throw new Error("Informe o nome do recurso.");
      const body: ResourceEditorPayload = {
        name: name.trim(),
        type,
        description: description.trim(),
      };
      if (paymentsAvailable) {
        if (paid && !/^\d{1,6}([,.]\d{1,2})?$/.test(price.trim()))
          throw new Error("Informe um valor válido, como 100,00.");
        const amountCents = Math.round(Number(price.replace(",", ".")) * 100);
        if (paid && (amountCents < 50 || amountCents > 99999999))
          throw new Error("O valor deve estar entre R$ 0,50 e R$ 999.999,99.");
        const minutes = number(block, "a duração do período", 1, 1440);
        const limit = number(
          maxMinutes,
          "o limite diário por morador",
          1,
          1440,
        );
        if (paid && type === "hourly" && limit < minutes)
          throw new Error(
            "O limite diário deve permitir pelo menos um período completo de reserva.",
          );
        body.paymentPolicy = {
          pricing: !paid
            ? { mode: "free" }
            : type === "daily"
              ? { mode: "per_day", amountCents }
              : { mode: "per_block", amountCents, blockMinutes: minutes },
          deadline: {
            advanceThresholdMinutes: number(
              advanceDays,
              "a antecedência das reservas distantes",
              0,
              525600,
              1440,
            ),
            distantPaymentMinutes: number(
              distantHours,
              "o prazo para reservas distantes",
              1,
              525600,
              60,
            ),
            nearPaymentMinutes: number(
              nearMinutes,
              "o prazo para reservas próximas",
              1,
              525600,
            ),
            beforeStartBufferMinutes: number(
              buffer,
              "o prazo antes do início",
              0,
              525600,
            ),
          },
          cancellation: {
            beforeStartMinutes: number(
              refundHours,
              "a antecedência para devolução",
              0,
              525600,
              60,
            ),
            refundPercent: number(
              refundPercent,
              "o percentual de devolução",
              0,
              100,
            ),
          },
          maxMinutesPerDay: limit,
        };
      }
      await onSave(body);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Não foi possível salvar o recurso.",
      );
    }
  };
  const numeric = (
    label: string,
    value: string,
    setter: (value: string) => void,
    min = 0,
    max = 525600,
  ) => (
    <label className="tw:space-y-1 tw:text-sm">
      {label}
      <Input
        type="number"
        min={min}
        max={max}
        step="any"
        value={value}
        disabled={busy}
        onChange={(e) => setter(e.target.value)}
      />
    </label>
  );
  return (
    <div className="tw:space-y-5">
      <h3 className="tw:text-xl tw:font-semibold">
        {resource ? "Editar recurso" : "Novo recurso"}
      </h3>
      <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
        <label className="tw:space-y-1 tw:text-sm">
          Nome
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={busy}
            maxLength={80}
            placeholder="Ex.: Salão de festas"
          />
        </label>
        <label className="tw:space-y-1 tw:text-sm">
          Tipo de reserva
          <NativeSelect
            aria-label="Tipo de reserva"
            value={type}
            onChange={(e) => setType(e.target.value as "hourly" | "daily")}
            disabled={busy}
          >
            <option value="hourly">Por horário</option>
            <option value="daily">Dia inteiro</option>
          </NativeSelect>
        </label>
      </div>
      <label className="tw:block tw:space-y-1 tw:text-sm">
        Descrição
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={busy}
          maxLength={160}
          rows={3}
        />
      </label>
      <section
        className="tw:space-y-4 tw:rounded-xl tw:border tw:p-4"
        aria-label="Preço e regras do recurso"
      >
        <h4 className="tw:font-semibold">Preço e regras</h4>
        <label className="tw:flex tw:items-center tw:gap-2 tw:text-sm">
          <input
            type="checkbox"
            checked={paid}
            disabled={busy || !paymentsAvailable}
            onChange={(e) => setPaid(e.target.checked)}
          />
          Recurso pago
        </label>
        {!paymentsAvailable ? (
          <p className="tw:text-sm tw:text-muted-foreground">
            A configuração de cobrança está indisponível neste ambiente. Salvar
            os dados básicos não altera a cobrança já configurada.
          </p>
        ) : (
          <>
            {!paid && (
              <p className="tw:text-sm tw:text-muted-foreground">
                Os moradores poderão reservar este recurso gratuitamente.
              </p>
            )}
            {paid && (
              <>
                <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
                  <label className="tw:space-y-1 tw:text-sm">
                    {type === "daily"
                      ? "Valor por diária (R$)"
                      : "Valor por período (R$)"}
                    <Input
                      inputMode="decimal"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      disabled={busy}
                    />
                  </label>
                  {type === "hourly" &&
                    numeric(
                      "Duração do período (minutos)",
                      block,
                      setBlock,
                      1,
                      1440,
                    )}
                </div>
                {!connected && (
                  <p className="tw:text-sm tw:text-muted-foreground">
                    Você pode definir os preços agora. Para receber pagamentos,
                    configure o{" "}
                    <Link
                      to="/admin/settings/stripe-connect"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tw:text-primary tw:underline"
                    >
                      Stripe Connect
                    </Link>{" "}
                    do condomínio.
                  </p>
                )}
              </>
            )}
            {type === "hourly" &&
              numeric(
                "Limite por morador por dia (minutos)",
                maxMinutes,
                setMaxMinutes,
                1,
                1440,
              )}
            {paid && (
              <details className="tw:space-y-4">
                <summary className="tw:cursor-pointer tw:font-medium">
                  Prazos de pagamento e cancelamento
                </summary>
                <p className="tw:text-sm tw:text-muted-foreground">
                  Defina um prazo para reservas feitas com antecedência e outro
                  para reservas próximas da data de uso.
                </p>
                <div className="tw:grid tw:gap-4 tw:sm:grid-cols-2">
                  {numeric(
                    "A partir de quantos dias a reserva é distante?",
                    advanceDays,
                    setAdvanceDays,
                  )}
                  {numeric(
                    "Prazo para pagar reservas distantes (horas)",
                    distantHours,
                    setDistantHours,
                    1,
                  )}
                  {numeric(
                    "Prazo para pagar reservas próximas (minutos)",
                    nearMinutes,
                    setNearMinutes,
                    1,
                  )}
                  {numeric(
                    "Encerrar pagamento antes do uso (minutos)",
                    buffer,
                    setBuffer,
                  )}
                  {numeric(
                    "Antecedência para devolução (horas)",
                    refundHours,
                    setRefundHours,
                  )}
                  {numeric(
                    "Percentual de devolução dentro do prazo",
                    refundPercent,
                    setRefundPercent,
                    0,
                    100,
                  )}
                </div>
                <p className="tw:text-xs tw:text-muted-foreground">
                  Fora do prazo, não há devolução automática. Pedidos de
                  atendimento continuam disponíveis. O cancelamento pela
                  administração solicita devolução integral.
                </p>
              </details>
            )}
          </>
        )}
        {resource && (
          <p className="tw:text-xs tw:text-muted-foreground">
            Alterações de preço e regras valem para novas reservas. As condições
            das reservas já feitas são preservadas.
          </p>
        )}
      </section>
      {error && (
        <p
          role="alert"
          className="tw:rounded-lg tw:bg-destructive/10 tw:p-3 tw:text-sm tw:text-destructive"
        >
          {error}
        </p>
      )}
      <div className="tw:flex tw:flex-col-reverse tw:gap-2 tw:sm:flex-row tw:sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          Cancelar
        </Button>
        <Button onClick={() => void submit()} disabled={busy}>
          {busy
            ? "Salvando…"
            : resource
              ? "Salvar alterações"
              : "Criar recurso"}
        </Button>
      </div>
    </div>
  );
}
