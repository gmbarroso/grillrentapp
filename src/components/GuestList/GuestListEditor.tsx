import { useId, useRef, useState, type FormEvent } from "react"
import { FileUp, Plus, Trash2, Users } from "lucide-react"
import type { Guest } from "../../types"
import { MAX_GUESTS, MAX_NAME_LENGTH, normalizeName, parseGuestCsv, type GuestInput } from "../../utils/guestCsv"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

const MAX_CSV_BYTES = 200 * 1024

interface GuestListEditorProps {
  guests: Guest[]
  isLoading?: boolean
  onAddGuests: (guests: GuestInput[]) => Promise<{ added: number; duplicates: number }>
  onRemoveGuest: (guestId: string) => Promise<unknown>
}

type Feedback = { tone: "success" | "error"; text: string } | null

const plural = (count: number, singular: string, pluralForm: string) => `${count} ${count === 1 ? singular : pluralForm}`

export default function GuestListEditor({ guests, isLoading = false, onAddGuests, onRemoveGuest }: GuestListEditorProps) {
  const [name, setName] = useState("")
  const [document, setDocument] = useState("")
  const [feedback, setFeedback] = useState<Feedback>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const nameId = useId()
  const documentId = useId()
  const listHeadingId = useId()

  const isFull = guests.length >= MAX_GUESTS

  const submitGuests = async (input: GuestInput[], describe: (added: number, duplicates: number) => string) => {
    setIsSubmitting(true)
    try {
      const result = await onAddGuests(input)
      setFeedback({ tone: result.added > 0 ? "success" : "error", text: describe(result.added, result.duplicates) })
      return result.added
    } catch (error) {
      setFeedback({ tone: "error", text: error instanceof Error ? error.message : "Não foi possível salvar a lista." })
      return 0
    } finally {
      setIsSubmitting(false)
    }
  }

  const addSingle = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = name.replace(/\s+/g, " ").trim()
    if (!trimmed) return setFeedback({ tone: "error", text: "Digite o nome do convidado." })
    if (guests.some((guest) => normalizeName(guest.name) === normalizeName(trimmed))) {
      return setFeedback({ tone: "error", text: `${trimmed} já está na lista.` })
    }
    const added = await submitGuests([{ name: trimmed, document: document.trim() || undefined }], (count) =>
      count > 0 ? `${trimmed} adicionado.` : `A lista já tem o máximo de ${MAX_GUESTS} convidados.`,
    )
    if (added > 0) {
      setName("")
      setDocument("")
    }
  }

  const importCsv = async (file: File | undefined) => {
    if (!file) return
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (file.size > MAX_CSV_BYTES) return setFeedback({ tone: "error", text: "Arquivo grande demais. Envie um CSV de até 200 KB." })

    const parsed = parseGuestCsv(await file.text(), guests.map((guest) => guest.name))
    if (parsed.guests.length === 0) {
      return setFeedback({ tone: "error", text: `Nenhum nome novo encontrado em ${file.name}.` })
    }
    await submitGuests(parsed.guests, (added, serverDuplicates) => {
      const duplicates = parsed.duplicates + serverDuplicates
      const overLimit = parsed.guests.length - added - serverDuplicates
      const details = [
        duplicates > 0 && `${plural(duplicates, "repetido ignorado", "repetidos ignorados")}`,
        parsed.invalid > 0 && `${plural(parsed.invalid, "linha inválida", "linhas inválidas")}`,
        overLimit > 0 && `${overLimit} acima do limite de ${MAX_GUESTS}`,
      ].filter(Boolean)
      return `${plural(added, "convidado importado", "convidados importados")} de ${file.name}${details.length ? ` · ${details.join(" · ")}` : ""}.`
    })
  }

  const removeGuest = async (guest: Guest) => {
    setRemovingId(guest.id)
    try {
      await onRemoveGuest(guest.id)
      setFeedback({ tone: "success", text: `${guest.name} removido.` })
    } catch (error) {
      setFeedback({ tone: "error", text: error instanceof Error ? error.message : "Não foi possível remover o convidado." })
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="tw:flex tw:flex-col tw:gap-4">
      <form onSubmit={addSingle} className="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-end">
        <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5">
          <label htmlFor={nameId} className="tw:text-sm tw:font-medium">Nome do convidado</label>
          <Input id={nameId} className="tw:h-11" value={name} maxLength={MAX_NAME_LENGTH} onChange={(e) => setName(e.target.value)} placeholder="Ana Souza" autoComplete="off" disabled={isFull} />
        </div>
        <div className="tw:flex tw:flex-col tw:gap-1.5 tw:sm:w-40">
          <label htmlFor={documentId} className="tw:text-sm tw:font-medium">
            Documento <span className="tw:font-normal tw:text-muted-foreground">(opcional)</span>
          </label>
          <Input id={documentId} className="tw:h-11" value={document} maxLength={40} onChange={(e) => setDocument(e.target.value)} placeholder="RG ou CPF" autoComplete="off" disabled={isFull} />
        </div>
        <Button type="submit" className="tw:h-11" disabled={isSubmitting || isFull}>
          <Plus aria-hidden="true" /> Adicionar
        </Button>
      </form>

      <div className="tw:flex tw:flex-col tw:gap-3 tw:rounded-lg tw:border tw:border-dashed tw:border-border tw:p-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
        <div className="tw:flex tw:flex-col tw:gap-1">
          <p className="tw:text-sm tw:font-medium">Importar de uma planilha</p>
          <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
            CSV com um nome por linha. Uma segunda coluna opcional vira o documento. Nomes repetidos são ignorados.
          </p>
        </div>
        <input ref={fileInputRef} type="file" accept=".csv,text/csv,text/plain" className="tw:sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void importCsv(e.target.files?.[0])} />
        <Button type="button" variant="outline" className="tw:h-11 tw:shrink-0" onClick={() => fileInputRef.current?.click()} disabled={isSubmitting || isFull}>
          <FileUp aria-hidden="true" /> Enviar CSV
        </Button>
      </div>

      <div role="status" aria-live="polite" className="tw:empty:hidden">
        {feedback && <p className={`tw:text-sm ${feedback.tone === "error" ? "tw:text-destructive" : "tw:text-success"}`}>{feedback.text}</p>}
      </div>

      <section aria-labelledby={listHeadingId} className="tw:flex tw:flex-col tw:gap-2">
        <h3 id={listHeadingId} className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-semibold">
          <Users className="tw:size-4 tw:text-primary" aria-hidden="true" />
          {plural(guests.length, "convidado", "convidados")}
        </h3>
        {isLoading ? (
          <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Carregando lista…</p>
        ) : guests.length === 0 ? (
          <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhum convidado ainda. Adicione pelo menos um para concluir a reserva.</p>
        ) : (
          <ul className="tw:m-0 tw:flex tw:max-h-72 tw:list-none tw:flex-col tw:divide-y tw:divide-border tw:overflow-y-auto tw:rounded-lg tw:border tw:border-border tw:p-0">
            {guests.map((guest) => (
              <li key={guest.id} className="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-2">
                <span className="tw:flex tw:min-w-0 tw:flex-col">
                  <span className="tw:truncate tw:text-sm tw:font-medium">{guest.name}</span>
                  {guest.document && <span className="tw:text-xs tw:text-muted-foreground">{guest.document}</span>}
                </span>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => void removeGuest(guest)} disabled={removingId === guest.id} aria-label={`Remover ${guest.name}`}>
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
