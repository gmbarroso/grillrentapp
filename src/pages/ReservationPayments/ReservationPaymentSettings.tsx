import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import LegalAcceptance from "../../components/LegalAcceptance/LegalAcceptance";
import {
  acceptanceFor,
  goToStripe,
  reservationRequest,
  type LegalDocument,
} from "../../utils/reservationPayments";

import { useLegalCopies } from "../../hooks/billing/useLegalCopies";
import ContractCopies from "../AdminSettings/ContractCopies";

interface Settings {
  enabled: boolean;
  configured: boolean;
  receiver: {
    connected: boolean;
    acceptingReservations: boolean;
    liveMode: boolean;
  } | null;
  documents?: { receiving: LegalDocument | null };
}
export default function ReservationPaymentSettings() {
  const { copies, mutate: reloadCopies } = useLegalCopies();
  const [settings, setSettings] = useState<Settings | null>(null),
    [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [receiverStatus, setReceiverStatus] = useState<{
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    pixEnabled: boolean;
    requirements: string[];
    disabledReason: string | null;
  } | null>(null);
  const reload = async () =>
    setSettings(await reservationRequest<Settings>("settings"));
  useEffect(() => {
    void reload().catch((e) => setError(e.message));
  }, []);
  useEffect(
    () => setAccepted(false),
    [
      settings?.documents?.receiving?.sha256,
      settings?.documents?.receiving?.version,
    ],
  );
  const act = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tente novamente.");
    } finally {
      setBusy(false);
    }
  };
  const connectLabel = settings?.receiver?.connected
    ? "Continuar cadastro na Stripe"
    : "Conectar conta do condomínio";
  const onboard = () =>
    act(async () => {
      const document = settings?.documents?.receiving;
      if (!document)
        throw new Error("Não foi possível carregar as condições de conexão.");
      const result = await reservationRequest<{ url: string }>(
        "receiver/onboard",
        { acceptance: acceptanceFor(document) },
      );
      void reloadCopies().catch(() => undefined);
      goToStripe(result.url);
    });
  return (
    <main className="tw:mx-auto tw:w-full tw:min-w-0 tw:max-w-4xl tw:break-words tw:space-y-6 tw:p-5">
      <header>
        <h1 className="tw:text-2xl tw:font-bold">Stripe Connect</h1>
        <p className="tw:mt-2 tw:text-muted-foreground">
          Conecte o condomínio à Stripe e conclua o cadastro pelo formulário
          dela. Os moradores pagam ao condomínio; a assinatura do Seu.Zé é
          contratada separadamente.
        </p>
      </header>
      <Link
        to="/admin/settings"
        className="tw:inline-block tw:text-primary tw:underline"
      >
        Voltar para configurações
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
              Não é necessário informar chaves secretas no Seu.Zé. A Stripe
              solicita os documentos e os dados bancários do recebedor. O
              cadastro e a aprovação dependem da verificação dela.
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
              accepted ||
              copies.some(
                (copy) =>
                  copy.purpose === "receiving" &&
                  copy.document.sha256 ===
                    settings.documents!.receiving!.sha256 &&
                  copy.document.version ===
                    settings.documents!.receiving!.version,
              ) ? (
                <Button disabled={busy} onClick={() => void onboard()}>
                  {connectLabel}
                </Button>
              ) : (
                <LegalAcceptance
                  document={settings.documents.receiving}
                  accepted={false}
                  disabled={busy}
                  triggerLabel={connectLabel}
                  confirmLabel="Aceitar e continuar para a Stripe"
                  label="Li e aceito as condições de recebimento e declaro ter poderes para representar o condomínio."
                  onChange={(value) => {
                    if (value) {
                      setAccepted(true);
                      void onboard();
                    }
                  }}
                />
              )
            ) : (
              <p>
                Não foi possível carregar as condições de conexão. Tente
                novamente mais tarde.
              </p>
            )}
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
                      );
                      setNotice(
                        "Novas cobranças habilitadas para os recursos configurados.",
                      );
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
                      });
                      setNotice(
                        "Novas cobranças desabilitadas. Pagamentos e devoluções anteriores continuam em acompanhamento.",
                      );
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
          <ContractCopies scope="receiving" />
        </>
      )}
    </main>
  );
}
