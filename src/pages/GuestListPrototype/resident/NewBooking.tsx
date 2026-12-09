import { useId, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { CreditCard, Users } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent } from "../../../components/ui/card"
import { Input } from "../../../components/ui/input"
import { formatCurrency, toLocalISODate } from "../formatters"
import { requiresGuestList, requiresPayment, usePrototype } from "../prototypeStore"
import { BASE_PATH } from "../shared"

const HOURS = Array.from({ length: 15 }, (_, index) => index + 8)

export function NewBooking() {
  const { resources, createBooking } = usePrototype()
  const navigate = useNavigate()
  const [resourceId, setResourceId] = useState(resources[0]?.id ?? "")
  const [date, setDate] = useState(toLocalISODate())
  const [startHour, setStartHour] = useState(18)
  const [endHour, setEndHour] = useState(20)
  const [error, setError] = useState<string | null>(null)
  const dateId = useId()
  const startId = useId()
  const endId = useId()

  const resource = resources.find((item) => item.id === resourceId)
  const needsPayment = requiresPayment(resource)
  const needsGuests = requiresGuestList(resource)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = createBooking({ resourceId, date, startHour, endHour })
    if (result.error || !result.booking) return setError(result.error ?? "Não foi possível reservar.")
    navigate(`${BASE_PATH}/morador/reservas/${result.booking.id}`)
  }

  return (
    <form onSubmit={submit} aria-labelledby="new-booking-title" className="tw:flex tw:flex-col tw:gap-4">
      <h2 id="new-booking-title" className="tw:text-lg tw:font-semibold">Nova reserva</h2>

      <fieldset className="tw:m-0 tw:grid tw:gap-3 tw:border-0 tw:p-0 tw:sm:grid-cols-2">
        <legend className="tw:sr-only">Recurso</legend>
        {resources.map((item) => (
          <label
            key={item.id}
            className={`tw:flex tw:cursor-pointer tw:flex-col tw:gap-2 tw:rounded-xl tw:border tw:p-4 tw:transition-colors tw:has-[:focus-visible]:ring-[3px] tw:has-[:focus-visible]:ring-ring/50 ${
              item.id === resourceId ? "tw:border-primary tw:bg-primary/5" : "tw:border-border tw:bg-card tw:hover:bg-accent"
            }`}
          >
            <input type="radio" name="resource" value={item.id} checked={item.id === resourceId} onChange={() => { setResourceId(item.id); setError(null) }} className="tw:sr-only" />
            <span className="tw:flex tw:items-center tw:justify-between tw:gap-2">
              <span className="tw:font-medium">{item.name}</span>
              <span className="tw:text-xs tw:text-muted-foreground">{item.type === "daily" ? "Dia inteiro" : "Por hora"}</span>
            </span>
            <span className="tw:flex tw:flex-wrap tw:gap-x-3 tw:gap-y-1 tw:text-xs tw:text-muted-foreground">
              <span>{requiresPayment(item) ? `Taxa ${formatCurrency(item.feeCents)}` : "Sem taxa"}</span>
              {requiresGuestList(item) && <span>Exige lista de convidados</span>}
            </span>
          </label>
        ))}
      </fieldset>

      <Card>
        <CardContent className="tw:flex tw:flex-col tw:gap-4">
          <div className="tw:flex tw:flex-col tw:gap-1.5 tw:sm:max-w-xs">
            <label htmlFor={dateId} className="tw:text-sm tw:font-medium">Data</label>
            <Input id={dateId} type="date" className="tw:h-11" min={toLocalISODate()} value={date} onChange={(e) => { setDate(e.target.value); setError(null) }} required />
          </div>
          {resource?.type === "hourly" && (
            <div className="tw:flex tw:gap-3">
              <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5 tw:sm:max-w-40">
                <label htmlFor={startId} className="tw:text-sm tw:font-medium">Início</label>
                <select id={startId} className="tw:h-11 tw:rounded-md tw:border tw:border-input tw:bg-background tw:px-3" value={startHour} onChange={(e) => { setStartHour(Number(e.target.value)); setError(null) }}>
                  {HOURS.slice(0, -1).map((hour) => <option key={hour} value={hour}>{hour}h</option>)}
                </select>
              </div>
              <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5 tw:sm:max-w-40">
                <label htmlFor={endId} className="tw:text-sm tw:font-medium">Término</label>
                <select id={endId} className="tw:h-11 tw:rounded-md tw:border tw:border-input tw:bg-background tw:px-3" value={endHour} onChange={(e) => { setEndHour(Number(e.target.value)); setError(null) }}>
                  {HOURS.slice(1).map((hour) => <option key={hour} value={hour}>{hour}h</option>)}
                </select>
              </div>
            </div>
          )}

          {(needsPayment || needsGuests) && (
            <div className="tw:flex tw:flex-col tw:gap-2 tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm">
              <p className="tw:font-medium">Depois de reservar, você terá 24h para:</p>
              <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-1.5 tw:p-0 tw:text-muted-foreground">
                {needsPayment && <li className="tw:flex tw:items-center tw:gap-2"><CreditCard className="tw:size-4" aria-hidden="true" /> Pagar a taxa de {formatCurrency(resource?.feeCents ?? 0)}</li>}
                {needsGuests && <li className="tw:flex tw:items-center tw:gap-2"><Users className="tw:size-4" aria-hidden="true" /> Montar a lista de convidados</li>}
              </ul>
              <p className="tw:text-muted-foreground">A data fica guardada para você enquanto isso.</p>
            </div>
          )}

          <div role="alert" className="tw:empty:hidden">{error && <p className="tw:text-sm tw:text-destructive">{error}</p>}</div>
          <Button type="submit" className="tw:h-11 tw:sm:self-start">Reservar</Button>
        </CardContent>
      </Card>
    </form>
  )
}
