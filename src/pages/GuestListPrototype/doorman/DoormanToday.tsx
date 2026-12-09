import { Link } from "react-router-dom"
import { ChevronRight, LogOut } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { formatEventDate, toLocalISODate } from "../formatters"
import { getEffectiveStatus, requiresGuestList, usePrototype, type Booking, type Resource } from "../prototypeStore"
import { BASE_PATH, describeSchedule } from "../shared"
import { DoormanLogin } from "./DoormanLogin"

const getTiming = (booking: Booking, resource: Resource | undefined, currentHour: number) => {
  if (resource?.type !== "hourly" || booking.startHour === undefined || booking.endHour === undefined) return null
  if (currentHour >= booking.endHour) return { label: "Encerrado", className: "tw:text-muted-foreground" }
  if (currentHour >= booking.startHour) return { label: "Agora", className: "tw:text-success tw:font-semibold" }
  return { label: "Mais tarde", className: "tw:text-muted-foreground" }
}

export function DoormanToday() {
  const { bookings, getResource, now, currentDoorman, doormanLogout } = usePrototype()
  if (!currentDoorman) return <DoormanLogin />

  const today = toLocalISODate()
  const currentHour = new Date(now).getHours()
  const todays = bookings
    .filter((booking) => booking.date === today && getEffectiveStatus(booking, now) === "confirmed")
    .sort((a, b) => (a.startHour ?? -1) - (b.startHour ?? -1))

  return (
    <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-md tw:flex-col tw:gap-5">
      <div className="tw:flex tw:items-start tw:justify-between tw:gap-3">
        <div className="tw:flex tw:flex-col tw:gap-1">
          <p className="tw:text-sm tw:font-semibold tw:text-primary">Portaria · {currentDoorman.name.split(" ")[0]}</p>
          <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight tw:first-letter:uppercase">{formatEventDate(today)}</h1>
          <p className="tw:text-sm tw:text-muted-foreground">
            {todays.length} {todays.length === 1 ? "reserva" : "reservas"} hoje
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={doormanLogout}>
          <LogOut aria-hidden="true" /> Sair
        </Button>
      </div>

      {todays.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhuma reserva confirmada para hoje.</p>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
          {todays.map((booking) => {
            const resource = getResource(booking.resourceId)
            const timing = getTiming(booking, resource, currentHour)
            const hasGuestList = requiresGuestList(resource) || booking.guests.length > 0
            const arrived = booking.guests.filter((guest) => guest.arrivedAt).length
            const content = (
              <>
                <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-0.5">
                  <span className="tw:flex tw:items-baseline tw:justify-between tw:gap-2">
                    <span className="tw:truncate tw:font-semibold">{resource?.name}</span>
                    {timing && <span className={`tw:shrink-0 tw:text-xs ${timing.className}`}>{timing.label}</span>}
                  </span>
                  <span className="tw:text-sm tw:text-muted-foreground">
                    {booking.unit} · {describeSchedule(booking, resource)}
                  </span>
                  {hasGuestList && (
                    <span className="tw:text-sm tw:font-medium tw:tabular-nums">
                      {arrived}/{booking.guests.length} convidados chegaram
                    </span>
                  )}
                </span>
                {hasGuestList && <ChevronRight className="tw:size-5 tw:shrink-0 tw:text-muted-foreground" aria-hidden="true" />}
              </>
            )
            const baseClass = "tw:flex tw:min-h-16 tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-4 tw:py-3 tw:text-foreground tw:no-underline"
            return (
              <li key={booking.id}>
                {hasGuestList ? (
                  <Link to={`${BASE_PATH}/porteiro/reservas/${booking.id}`} className={`${baseClass} tw:hover:bg-accent`} aria-label={`${resource?.name}, ${booking.unit}. Abrir lista de convidados`}>
                    {content}
                  </Link>
                ) : (
                  <div className={baseClass}>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
