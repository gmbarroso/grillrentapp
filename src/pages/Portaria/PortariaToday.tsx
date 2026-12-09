import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { useDoormanBookings } from "../../hooks/doorman/useDoormanBookings"
import type { Booking } from "../../types"
import { formatBookingTimeInterval } from "../../utils/booking-datetime"
import { bookingHasGuestList } from "../../utils/booking-status"

const todayTitle = () => {
  const text = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date())
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const getTiming = (booking: Booking, now: number) => {
  if (booking.resourceType !== "hourly") return null
  if (now >= new Date(booking.endTime).getTime()) return { label: "Encerrado", className: "tw:text-muted-foreground" }
  if (now >= new Date(booking.startTime).getTime()) return { label: "Agora", className: "tw:font-semibold tw:text-success" }
  return { label: "Mais tarde", className: "tw:text-muted-foreground" }
}

export const describeSchedule = (booking: Booking) =>
  booking.resourceType === "daily" ? "Dia inteiro" : formatBookingTimeInterval(booking.startTime, booking.endTime)

export const unitLabel = (booking: Booking) => `Apto ${booking.userApartment} · Bl. ${booking.userBlock}`

export default function PortariaToday() {
  const { bookings, isLoading, isError } = useDoormanBookings(true)
  const now = Date.now()

  return (
    <div className="tw:flex tw:flex-col tw:gap-5">
      <div className="tw:flex tw:flex-col tw:gap-1">
        <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight">{todayTitle()}</h1>
        <p className="tw:text-sm tw:text-muted-foreground">
          {isLoading ? "Carregando reservas…" : `${bookings.length} ${bookings.length === 1 ? "reserva confirmada" : "reservas confirmadas"} hoje`}
        </p>
      </div>

      {isError ? (
        <p role="alert" className="tw:rounded-lg tw:bg-destructive/10 tw:p-4 tw:text-sm tw:text-destructive">Não foi possível carregar as reservas. Verifique a conexão.</p>
      ) : !isLoading && bookings.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhuma reserva confirmada para hoje.</p>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
          {bookings.map((booking) => {
            const timing = getTiming(booking, now)
            const hasGuestList = bookingHasGuestList(booking)
            const content = (
              <>
                <span className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-0.5">
                  <span className="tw:flex tw:items-baseline tw:justify-between tw:gap-2">
                    <span className="tw:truncate tw:font-semibold">{booking.resourceName}</span>
                    {timing && <span className={`tw:shrink-0 tw:text-xs ${timing.className}`}>{timing.label}</span>}
                  </span>
                  <span className="tw:text-sm tw:text-muted-foreground">{unitLabel(booking)} · {describeSchedule(booking)}</span>
                  {hasGuestList && (
                    <span className="tw:text-sm tw:font-medium tw:tabular-nums">
                      {booking.arrivedCount ?? 0}/{booking.guestCount ?? 0} convidados chegaram
                    </span>
                  )}
                </span>
                {hasGuestList && <ChevronRight className="tw:size-5 tw:shrink-0 tw:text-muted-foreground" aria-hidden="true" />}
              </>
            )
            const baseClass = "tw:flex tw:min-h-16 tw:items-center tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-card tw:px-4 tw:py-3 tw:text-card-foreground tw:no-underline"
            return (
              <li key={booking.id}>
                {hasGuestList ? (
                  <Link to={`/portaria/reservas/${encodeURIComponent(booking.id)}`} className={`${baseClass} tw:transition-colors tw:hover:bg-accent`} aria-label={`${booking.resourceName}, ${unitLabel(booking)}. Abrir lista de convidados`}>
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
