import { useMemo, useState } from "react"
import { Check, Search, Undo2 } from "lucide-react"
import { Input } from "../../components/ui/input"
import { formatEventDate, formatTime } from "./formatters"
import { normalizeName } from "./guestCsv"
import { usePrototype, type GuestEvent } from "./prototypeStore"

type Filter = "all" | "pending" | "arrived"

const FILTER_LABELS: Record<Filter, string> = { all: "Todos", pending: "Faltam", arrived: "Chegaram" }

function EventGuestList({ event, query, filter }: { event: GuestEvent; query: string; filter: Filter }) {
  const { toggleArrival } = usePrototype()
  const arrivedCount = event.guests.filter((guest) => guest.arrivedAt).length
  const normalizedQuery = normalizeName(query)

  const visibleGuests = event.guests
    .filter((guest) => (filter === "all" ? true : filter === "arrived" ? guest.arrivedAt : !guest.arrivedAt))
    .filter((guest) => !normalizedQuery || normalizeName(guest.name).includes(normalizedQuery) || guest.document?.includes(query.trim()))
    .sort((a, b) => Number(Boolean(a.arrivedAt)) - Number(Boolean(b.arrivedAt)) || a.name.localeCompare(b.name, "pt-BR"))

  return (
    <section aria-labelledby={`${event.id}-title`} className="tw:flex tw:flex-col tw:gap-3">
      <header className="tw:flex tw:flex-col tw:gap-2">
        <div className="tw:flex tw:items-baseline tw:justify-between tw:gap-3">
          <h2 id={`${event.id}-title`} className="tw:text-lg tw:font-semibold">{event.resourceName}</h2>
          <p className="tw:shrink-0 tw:text-sm tw:font-semibold tw:tabular-nums">
            {arrivedCount}/{event.guests.length} <span className="tw:font-normal tw:text-muted-foreground">chegaram</span>
          </p>
        </div>
        <p className="tw:text-sm tw:text-muted-foreground">{event.hostName} · {event.unit}</p>
        <div className="tw:h-1.5 tw:overflow-hidden tw:rounded-full tw:bg-muted" aria-hidden="true">
          <div className="tw:h-full tw:rounded-full tw:bg-success tw:transition-all" style={{ width: `${event.guests.length ? (arrivedCount / event.guests.length) * 100 : 0}%` }} />
        </div>
      </header>

      {visibleGuests.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhum convidado encontrado.</p>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
          {visibleGuests.map((guest) => {
            const arrived = Boolean(guest.arrivedAt)
            return (
              <li key={guest.id}>
                <button
                  type="button"
                  onClick={() => toggleArrival(event.id, guest.id)}
                  aria-pressed={arrived}
                  className={`tw:flex tw:min-h-14 tw:w-full tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:px-4 tw:py-3 tw:text-left tw:transition-colors ${
                    arrived ? "tw:border-success/40 tw:bg-success/10" : "tw:border-border tw:bg-card tw:hover:bg-accent"
                  }`}
                >
                  <span
                    className={`tw:flex tw:size-7 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border-2 ${
                      arrived ? "tw:border-success tw:bg-success tw:text-background" : "tw:border-muted-foreground/40"
                    }`}
                    aria-hidden="true"
                  >
                    {arrived && <Check className="tw:size-4" strokeWidth={3} />}
                  </span>
                  <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col">
                    <span className={`tw:truncate tw:font-medium ${arrived ? "tw:text-muted-foreground" : ""}`}>{guest.name}</span>
                    {guest.document && <span className="tw:text-xs tw:text-muted-foreground">{guest.document}</span>}
                  </span>
                  {arrived && guest.arrivedAt ? (
                    <span className="tw:flex tw:shrink-0 tw:items-center tw:gap-1 tw:text-xs tw:text-muted-foreground">
                      {formatTime(guest.arrivedAt)} <Undo2 className="tw:size-3.5" aria-label="Toque para desfazer" />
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
    </section>
  )
}

export function DoormanView() {
  const { events } = usePrototype()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const today = new Date().toISOString().slice(0, 10)

  const todaysEvents = useMemo(() => events.filter((event) => event.isConfirmed && event.date === today), [events, today])
  const totals = todaysEvents.reduce(
    (acc, event) => ({ guests: acc.guests + event.guests.length, arrived: acc.arrived + event.guests.filter((guest) => guest.arrivedAt).length }),
    { guests: 0, arrived: 0 },
  )

  return (
    <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-md tw:flex-col tw:gap-5">
      <div className="tw:flex tw:flex-col tw:gap-1">
        <p className="tw:text-sm tw:font-semibold tw:text-primary">Portaria · Hoje</p>
        <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight tw:first-letter:uppercase">{formatEventDate(today)}</h1>
        <p className="tw:text-sm tw:text-muted-foreground">
          {todaysEvents.length} {todaysEvents.length === 1 ? "evento" : "eventos"} · {totals.arrived} de {totals.guests} convidados chegaram
        </p>
      </div>

      <div className="tw:sticky tw:top-0 tw:z-10 tw:flex tw:flex-col tw:gap-3 tw:bg-background tw:py-2">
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

      {todaysEvents.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhuma reserva confirmada com lista de convidados para hoje.</p>
      ) : (
        todaysEvents.map((event) => <EventGuestList key={event.id} event={event} query={query} filter={filter} />)
      )}
    </div>
  )
}
