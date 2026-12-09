import { useId, useRef, useState, type FormEvent } from "react"
import { FileUp, Plus, Trash2, Users } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { MAX_GUESTS, MAX_NAME_LENGTH, normalizeName, parseGuestCsv } from "./guestCsv"
import { usePrototype, type Booking } from "./prototypeStore"

const MAX_CSV_BYTES = 200 * 1024

export function GuestListEditor({ booking: event }: { booking: Booking }) {
  const { addGuests, removeGuest } = usePrototype()
  const [name, setName] = useState("")
  const [document, setDocument] = useState("")
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const nameId = useId()
  const documentId = useId()

  const existingNames = event.guests.map((guest) => guest.name)

  const addSingle = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const trimmed = name.replace(/\s+/g, " ").trim()
    if (!trimmed) return setFeedback({ tone: "error", text: "Digite o nome do convidado." })
    if (existingNames.some((existing) => normalizeName(existing) === normalizeName(trimmed))) {
      return setFeedback({ tone: "error", text: `${trimmed} já está na lista.` })
    }
    if (addGuests(event.id, [{ name: trimmed, document: document.trim() || undefined }]) === 0) {
      return setFeedback({ tone: "error", text: `A lista já tem o máximo de ${MAX_GUESTS} convidados.` })
    }
    setName("")
    setDocument("")
    setFeedback({ tone: "success", text: `${trimmed} adicionado.` })
  }

  const importCsv = async (file: File | undefined) => {
    if (!file) return
    if (file.size > MAX_CSV_BYTES) return setFeedback({ tone: "error", text: "Arquivo grande demais. Envie um CSV de até 200 KB." })
    const result = parseGuestCsv(await file.text(), existingNames)
    const added = addGuests(event.id, result.guests)
    const details = [
      result.duplicates > 0 && `${result.duplicates} repetido${result.duplicates > 1 ? "s" : ""} ignorado${result.duplicates > 1 ? "s" : ""}`,
      result.invalid > 0 && `${result.invalid} linha${result.invalid > 1 ? "s" : ""} inválida${result.invalid > 1 ? "s" : ""}`,
      added < result.guests.length && `${result.guests.length - added} acima do limite de ${MAX_GUESTS}`,
    ].filter(Boolean)
    setFeedback({
      tone: added > 0 ? "success" : "error",
      text: `${added} convidado${added === 1 ? "" : "s"} importado${added === 1 ? "" : "s"} de ${file.name}${details.length ? ` · ${details.join(" · ")}` : ""}.`,
    })
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="tw:flex tw:flex-col tw:gap-5">
      <form onSubmit={addSingle} className="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-end">
        <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5">
          <label htmlFor={nameId} className="tw:text-sm tw:font-medium">Nome do convidado</label>
          <Input id={nameId} className="tw:h-11" value={name} maxLength={MAX_NAME_LENGTH} onChange={(e) => setName(e.target.value)} placeholder="Ana Souza" autoComplete="off" />
        </div>
        <div className="tw:flex tw:flex-col tw:gap-1.5 tw:sm:w-44">
          <label htmlFor={documentId} className="tw:text-sm tw:font-medium">
            Documento <span className="tw:font-normal tw:text-muted-foreground">(opcional)</span>
          </label>
          <Input id={documentId} className="tw:h-11" value={document} maxLength={40} onChange={(e) => setDocument(e.target.value)} placeholder="RG ou CPF" autoComplete="off" />
        </div>
        <Button type="submit" className="tw:h-11">
          <Plus aria-hidden="true" /> Adicionar
        </Button>
      </form>

      <div className="tw:flex tw:flex-col tw:gap-3 tw:rounded-xl tw:border tw:border-dashed tw:border-border tw:p-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
        <div className="tw:flex tw:flex-col tw:gap-1">
          <p className="tw:text-sm tw:font-medium">Importar de uma planilha</p>
          <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
            Arquivo CSV com um nome por linha. Uma segunda coluna opcional vira o documento. Nomes repetidos são ignorados.
          </p>
        </div>
        <input ref={fileInputRef} type="file" accept=".csv,text/csv,text/plain" className="tw:sr-only" id={`${nameId}-csv`} onChange={(e) => void importCsv(e.target.files?.[0])} />
        <Button type="button" variant="outline" className="tw:h-11 tw:shrink-0" onClick={() => fileInputRef.current?.click()}>
          <FileUp aria-hidden="true" /> Enviar CSV
        </Button>
      </div>

      <div role="status" aria-live="polite" className="tw:empty:hidden">
        {feedback && <p className={`tw:text-sm ${feedback.tone === "error" ? "tw:text-destructive" : "tw:text-success"}`}>{feedback.text}</p>}
      </div>

      <section aria-labelledby={`${nameId}-list`} className="tw:flex tw:flex-col tw:gap-2">
        <h3 id={`${nameId}-list`} className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-semibold">
          <Users className="tw:size-4 tw:text-primary" aria-hidden="true" />
          {event.guests.length} {event.guests.length === 1 ? "convidado" : "convidados"}
        </h3>
        {event.guests.length === 0 ? (
          <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhum convidado ainda. Adicione pelo menos um para concluir a reserva.</p>
        ) : (
          <ul className="tw:m-0 tw:flex tw:max-h-80 tw:list-none tw:flex-col tw:divide-y tw:divide-border tw:overflow-y-auto tw:rounded-lg tw:border tw:border-border tw:p-0">
            {event.guests.map((guest) => (
              <li key={guest.id} className="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-2.5">
                <span className="tw:flex tw:min-w-0 tw:flex-col">
                  <span className="tw:truncate tw:text-sm tw:font-medium">{guest.name}</span>
                  {guest.document && <span className="tw:text-xs tw:text-muted-foreground">{guest.document}</span>}
                </span>
                <Button type="button" variant="ghost" size="icon" onClick={() => {
                    if (!removeGuest(event.id, guest.id)) {
                      setFeedback({ tone: "error", text: "A reserva confirmada precisa de pelo menos um convidado. Adicione outro antes de remover." })
                    }
                  }} aria-label={`Remover ${guest.name}`}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
