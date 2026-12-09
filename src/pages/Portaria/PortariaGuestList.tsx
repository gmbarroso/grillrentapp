import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Check, Search, Undo2 } from "lucide-react"
import { useGuestList } from "../../hooks/guestList/useGuestList"
import { useToast } from "../../context/ToastContext"
import { Input } from "../../components/ui/input"
import { BOOKING_DISPLAY_TIMEZONE } from "../../utils/booking-datetime"
import { normalizeName } from "../../utils/guestCsv"
import { describeSchedule, unitLabel } from "./PortariaToday"

type Filter = "all" | "pending" | "arrived"
const FILTER_LABELS: Record<Filter, string> = { all: "Todos", pending: "Faltam", arrived: "Chegaram" }

const formatArrival = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: BOOKING_DISPLAY_TIMEZONE }).format(new Date(iso))

const LIVE_REFRESH_MS = 15_000

export default function PortariaGuestList() {
  const { bookingId = "" } = useParams()
  const { showToast } = useToast()
  const { guests, booking, isLoading, isError, setArrival } = useGuestList(bookingId, { refreshInterval: LIVE_REFRESH_MS })
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")

  const arrivedCount = guests.filter((guest) => guest.arrivedAt).length
  const visibleGuests = useMemo(() => {
    const normalizedQuery = normalizeName(query)
    return guests
      .filter((guest) => (filter === "all" ? true : filter === "arrived" ? Boolean(guest.arrivedAt) : !guest.arrivedAt))
      .filter((guest) => !normalizedQuery || normalizeName(guest.name).includes(normalizedQuery) || Boolean(guest.document?.includes(query.trim())))
      .sort((a, b) => Number(Boolean(a.arrivedAt)) - Number(Boolean(b.arrivedAt)) || a.name.localeCompare(b.name, "pt-BR"))
  }, [filter, guests, query])

  const toggleArrival = async (guestId: string, arrived: boolean) => {
    try {
      await setArrival(guestId, arrived)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Não foi possível registrar a chegada.", "error")
    }
  }

  const backLink = (
    <Link to="/portaria" className="tw:flex tw:items-center tw:gap-1 tw:self-start tw:text-sm tw:text-muted-foreground tw:no-underline tw:hover:text-foreground">
      <ArrowLeft className="tw:size-4" aria-hidden="true" /> Reservas de hoje
    </Link>
  )

  if (isError) {
    return (
      <div className="tw:flex tw:flex-col tw:gap-4">
        {backLink}
        <p role="alert" className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Esta lista não está disponível para a portaria.</p>
      </div>
    )
  }

  const progress = guests.length ? (arrivedCount / guests.length) * 100 : 0

  return (
    <div className="tw:flex tw:flex-col tw:gap-4">
      {backLink}
      <header className="tw:flex tw:flex-col tw:gap-2">
        <div className="tw:flex tw:items-baseline tw:justify-between tw:gap-3">
          <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight">{booking?.resourceName ?? "Lista de convidados"}</h1>
          <p className="tw:shrink-0 tw:text-sm tw:font-semibold tw:tabular-nums" aria-live="polite">
            {arrivedCount}/{guests.length} <span className="tw:font-normal tw:text-muted-foreground">chegaram</span>
          </p>
        </div>
        {booking && <p className="tw:text-sm tw:text-muted-foreground">{unitLabel(booking)} · {describeSchedule(booking)}</p>}
        <div className="tw:h-1.5 tw:overflow-hidden tw:rounded-full tw:bg-muted" role="progressbar" aria-label="Convidados que chegaram" aria-valuemin={0} aria-valuemax={guests.length} aria-valuenow={arrivedCount}>
          <div className="tw:h-full tw:rounded-full tw:bg-success tw:transition-all" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div className="tw:sticky tw:top-14 tw:z-10 tw:flex tw:flex-col tw:gap-3 tw:bg-background tw:py-2">
        <div className="tw:relative">
          <Search className="tw:pointer-events-none tw:absolute tw:left-3 tw:top-1/2 tw:size-4 tw:-translate-y-1/2 tw:text-muted-foreground" aria-hidden="true" />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar convidado" aria-label="Buscar convidado pelo nome ou documento" className="tw:h-12 tw:pl-9 tw:text-base" />
        </div>
        <div role="group" aria-label="Filtrar convidados" className="tw:grid tw:grid-cols-3 tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1">
          {(Object.keys(FILTER_LABELS) as Filter[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
              className={`tw:h-9 tw:rounded-md tw:text-sm tw:font-medium tw:transition-colors ${filter === option ? "tw:bg-background tw:text-foreground tw:shadow-xs" : "tw:text-muted-foreground"}`}
            >
              {FILTER_LABELS[option]}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Carregando lista…</p>
      ) : visibleGuests.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhum convidado encontrado.</p>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
          {visibleGuests.map((guest) => {
            const arrived = Boolean(guest.arrivedAt)
            return (
              <li key={guest.id}>
                <button
                  type="button"
                  onClick={() => void toggleArrival(guest.id, !arrived)}
                  aria-pressed={arrived}
                  className={`tw:flex tw:min-h-14 tw:w-full tw:items-center tw:gap-3 tw:rounded-lg tw:border tw:px-4 tw:py-3 tw:text-left tw:transition-colors ${
                    arrived ? "tw:border-success/40 tw:bg-success/10" : "tw:border-border tw:bg-card tw:hover:bg-accent"
                  }`}
                >
                  <span
                    className={`tw:flex tw:size-7 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border-2 ${arrived ? "tw:border-success tw:bg-success tw:text-background" : "tw:border-muted-foreground/40"}`}
                    aria-hidden="true"
                  >
                    {arrived && <Check className="tw:size-4" strokeWidth={3} />}
                  </span>
                  <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col">
                    <span className={`tw:truncate tw:font-medium ${arrived ? "tw:text-muted-foreground" : "tw:text-foreground"}`}>{guest.name}</span>
                    {guest.document && <span className="tw:text-xs tw:text-muted-foreground">{guest.document}</span>}
                  </span>
                  {arrived && guest.arrivedAt ? (
                    <span className="tw:flex tw:shrink-0 tw:items-center tw:gap-1 tw:text-xs tw:text-muted-foreground">
                      {formatArrival(guest.arrivedAt)} <Undo2 className="tw:size-3.5" aria-hidden="true" />
                      <span className="tw:sr-only">Toque para desfazer</span>
                    </span>
                  ) : (
                    <span className="tw:shrink-0 tw:text-xs tw:font-medium tw:text-primary">Marcar chegada</span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
