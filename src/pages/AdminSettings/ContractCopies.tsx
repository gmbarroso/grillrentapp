import { CheckCircle2 } from "lucide-react";
import { LegalDocumentViewer } from "../../components/LegalAcceptance/LegalAcceptance";
import { useLegalCopies } from "../../hooks/billing/useLegalCopies";
import { useAuth } from "../../context/AuthContext";

export default function ContractCopies({
  scope = "all",
}: {
  scope?: "all" | "service" | "receiving";
}) {
  const { copies, error, mutate } = useLegalCopies();
  const { user } = useAuth();
  const seen = new Set<string>();
  const documents = copies.filter((copy) => {
    if (scope === "receiving" && copy.purpose !== "receiving") return false;
    if (
      scope === "service" &&
      !["service", "paid_subscription"].includes(copy.purpose)
    )
      return false;
    const key = `${["service", "paid_subscription"].includes(copy.purpose) ? "service" : copy.purpose}:${copy.document.sha256}:${copy.document.version}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (error)
    return (
      <p role="alert" className="tw:text-sm">
        Não foi possível consultar o registro dos termos.{" "}
        <button
          type="button"
          className="tw:text-primary tw:underline"
          onClick={() => void mutate()}
        >
          Tentar novamente
        </button>
      </p>
    );
  if (!documents.length) return null;
  return (
    <section
      className="tw:space-y-4 tw:rounded-xl tw:border tw:bg-card tw:p-5"
      aria-label="Registro de aceite dos termos"
    >
      <h3 className="tw:font-semibold">Termos e condições</h3>
      {documents.map((copy) => (
        <article key={copy.id} className="tw:space-y-2">
          <p className="tw:flex tw:items-start tw:gap-2 tw:text-sm">
            <CheckCircle2
              size={18}
              className="tw:shrink-0 tw:text-primary"
              aria-hidden="true"
            />
            {copy.purpose === "receiving"
              ? "Condições de recebimentos aceitas pelo representante do condomínio."
              : copy.purpose === "reservation"
                ? "Condições da reserva aceitas."
                : copy.userId === user?.id
                  ? "Você aceitou os termos e condições de serviço."
                  : "Termos e condições de serviço aceitos pelo representante do condomínio."}
          </p>
          <div className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
            <p className="tw:text-xs tw:text-muted-foreground">
              Registrado em {new Date(copy.acceptedAt).toLocaleString("pt-BR")}{" "}
              · Versão {copy.document.version}
            </p>
            <LegalDocumentViewer
              document={copy.document}
              acceptedAt={copy.acceptedAt}
            />
          </div>
        </article>
      ))}
    </section>
  );
}
