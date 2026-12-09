import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { Card, CardContent } from "../../../components/ui/card"
import { formatShortDate } from "../formatters"
import { getEffectiveStatus, usePrototype } from "../prototypeStore"
import { BASE_PATH, BookingStatusBadge, describeSchedule, getPendingReason, PageHeader } from "../shared"
import { NewBooking } from "./NewBooking"

export function MyBookings() {
  const { bookings, getResource, now } = usePrototype()
  const mine = bookings
    .filter((booking) => booking.isMine)
    .sort((a, b) => Number(getEffectiveStatus(b, now) === "pending") - Number(getEffectiveStatus(a, now) === "pending") || a.date.localeCompare(b.date))

  return (
    <div className="shadcn-pilot tw:flex tw:flex-col tw:gap-8">
      <section className="tw:flex tw:flex-col tw:gap-3">
      <PageHeader title="Minhas próximas reservas" description="Toque numa reserva para pagar, editar a lista de convidados ou ver os detalhes." />
      {mine.length === 0 ? (
        <Card>
          <CardContent className="tw:text-sm tw:text-muted-foreground">Nenhuma reserva ainda.</CardContent>
        </Card>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
          {mine.map((booking) => {
            const resource = getResource(booking.resourceId)
            const status = getEffectiveStatus(booking, now)
            return (
              <li key={booking.id}>
                <Link
                  to={`${BASE_PATH}/morador/reservas/${booking.id}`}
                  className="tw:flex tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:text-foreground tw:no-underline tw:hover:bg-accent"
                >
                  <span className="tw:flex tw:flex-1 tw:flex-col tw:gap-1">
                    <span className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                      <span className="tw:font-medium">{resource?.name}</span>
                      <BookingStatusBadge booking={booking} now={now} />
                    </span>
                    <span className="tw:text-sm tw:text-muted-foreground">
                      {formatShortDate(booking.date)} · {describeSchedule(booking, resource)}
                      {booking.guests.length > 0 && ` · ${booking.guests.length} convidados`}
                    </span>
                    {status === "pending" && <span className="tw:text-sm tw:font-medium">{getPendingReason(booking, resource)}</span>}
                  </span>
                  <span className="tw:flex tw:items-center tw:gap-1 tw:text-sm tw:font-medium tw:text-primary">
                    {status === "pending" ? "Concluir" : "Ver"} <ChevronRight className="tw:size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      </section>
      <NewBooking />
    </div>
  )
}
