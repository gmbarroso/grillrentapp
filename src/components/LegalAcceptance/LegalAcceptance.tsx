import { useEffect, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import type { LegalDocument } from "../../utils/reservationPayments";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

export function downloadLegalDocument(
  document: LegalDocument,
  acceptedAt?: string,
) {
  const text = `${document.title}\nVersão: ${document.version}\nSHA-256: ${document.sha256}${acceptedAt ? `\nAceite registrado em: ${acceptedAt}` : ""}\n\n${document.text}`;
  const href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const link = window.document.createElement("a");
  link.href = href;
  link.download = "TERMOS DO SERVIÇO SEU.ZÉ.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export function LegalDocumentViewer({
  document,
  acceptedAt,
  label = "Ler novamente",
}: {
  document: LegalDocument;
  acceptedAt?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-4">
        <button
          type="button"
          className="tw:text-sm tw:font-medium tw:text-primary tw:underline"
          onClick={() => setOpen(true)}
        >
          {label}
        </button>
        <button
          type="button"
          className="tw:inline-flex tw:items-center tw:gap-1 tw:text-sm tw:font-medium tw:text-primary tw:underline"
          onClick={() => downloadLegalDocument(document, acceptedAt)}
        >
          <Download size={14} aria-hidden="true" />
          Baixar
        </button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="tw:flex tw:max-h-[90dvh] tw:flex-col tw:sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{document.title}</DialogTitle>
            <DialogDescription>
              Versão {document.version}
              {acceptedAt
                ? ` · Aceite em ${new Date(acceptedAt).toLocaleString("pt-BR")}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="tw:min-h-0 tw:overflow-y-auto tw:whitespace-pre-wrap tw:break-words tw:rounded-lg tw:border tw:p-4 tw:text-sm tw:leading-relaxed">
            {document.text}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadLegalDocument(document, acceptedAt)}
            >
              Baixar cópia
            </Button>
            <Button type="button" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function LegalAcceptance({
  document,
  accepted,
  onChange,
  label,
  disabled = false,
  triggerLabel = "Ler e aceitar os termos",
  confirmLabel = "Confirmar aceite",
}: {
  document: LegalDocument;
  accepted: boolean;
  onChange: (accepted: boolean) => void;
  label: string;
  disabled?: boolean;
  triggerLabel?: string;
  confirmLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    setChecked(false);
    setOpen(false);
  }, [document.sha256]);
  if (accepted)
    return (
      <div className="tw:space-y-2 tw:rounded-lg tw:border tw:p-4">
        <p className="tw:flex tw:items-start tw:gap-2 tw:text-sm">
          <CheckCircle2
            size={18}
            className="tw:shrink-0 tw:text-primary"
            aria-hidden="true"
          />
          {
            "Leitura e concordância confirmadas. O aceite será registrado ao concluir esta operação."
          }
        </p>
        <LegalDocumentViewer document={document} />
      </div>
    );
  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => {
          setChecked(false);
          setOpen(true);
        }}
      >
        {triggerLabel}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="tw:flex tw:max-h-[90dvh] tw:flex-col tw:sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{document.title}</DialogTitle>
            <DialogDescription>
              Confira as condições antes de continuar. Versão {document.version}
              .
            </DialogDescription>
          </DialogHeader>
          <div className="tw:min-h-0 tw:overflow-y-auto tw:whitespace-pre-wrap tw:break-words tw:rounded-lg tw:border tw:p-4 tw:text-sm tw:leading-relaxed">
            {document.text}
          </div>
          <label className="tw:flex tw:items-start tw:gap-3 tw:text-sm tw:leading-relaxed">
            <input
              type="checkbox"
              className="tw:mt-1 tw:shrink-0"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              disabled={disabled}
            />
            {label}
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => downloadLegalDocument(document)}
            >
              Baixar cópia
            </Button>
            <Button
              type="button"
              disabled={!checked || disabled}
              onClick={() => {
                onChange(true);
                setOpen(false);
              }}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
