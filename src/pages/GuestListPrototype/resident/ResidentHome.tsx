import { Link } from "react-router-dom"
import { AlertCircle, CalendarPlus, ChevronRight } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent } from "../../../components/ui/card"
import { formatRemaining, formatShortDate, toLocalISODate } from "../formatters"
import { getEffectiveStatus, RESIDENT, usePrototype } from "../prototypeStore"
import { BASE_PATH, describeSchedule, getPendingReason, PageHeader } from "../shared"

export function ResidentHome() {
  const { bookings, getResource, now } = usePrototype()
  const mine = bookings.filter((booking) => booking.isMine)
  const pending = mine.filter((booking) => getEffectiveStatus(booking, now) === "pending")
  const upcoming = mine
    .filter((booking) => getEffectiveStatus(booking, now) === "confirmed" && booking.date >= toLocalISODate())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)

  return (
    <div className="tw:flex tw:flex-col tw:gap-6">
      <PageHeader
        eyebrow={RESIDENT.unit}
        title={`Olá, ${RESIDENT.name.split(" ")[0]}`}
        action={
          <Button asChild className="tw:h-11">
            <Link to={`${BASE_PATH}/morador/reservar`}>
              <CalendarPlus aria-hidden="true" /> Nova reserva
            </Link>
          </Button>
        }
      />

      {pending.map((booking) => {
        const resource = getResource(booking.resourceId)
        return (
          <Link
            key={booking.id}
            to={`${BASE_PATH}/morador/reservas/${booking.id}`}
            className="tw:flex tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-warning/50 tw:bg-warning/10 tw:p-4 tw:text-foreground tw:no-underline tw:hover:bg-warning/15"
          >
            <AlertCircle className="tw:size-5 tw:shrink-0 tw:text-warning" aria-hidden="true" />
            <span className="tw:flex tw:flex-1 tw:flex-col tw:gap-0.5">
              <span className="tw:text-sm tw:font-semibold">
                Sua reserva de {resource?.name} em {formatShortDate(booking.date)} está pendente
              </span>
              <span className="tw:text-sm tw:text-muted-foreground">
                {getPendingReason(booking, resource)}
                {booking.expiresAt && ` · expira em ${formatRemaining(new Date(booking.expiresAt).getTime() - now)}`}
              </span>
            </span>
            <span className="tw:flex tw:items-center tw:gap-1 tw:text-sm tw:font-medium tw:text-primary">
              Concluir <ChevronRight className="tw:size-4" aria-hidden="true" />
            </span>
          </Link>
        )
      })}

      <section aria-labelledby="upcoming-title" className="tw:flex tw:flex-col tw:gap-3">
        <h2 id="upcoming-title" className="tw:text-base tw:font-semibold">Próximas reservas</h2>
        {upcoming.length === 0 ? (
          <Card>
            <CardContent className="tw:text-sm tw:text-muted-foreground">Você ainda não tem reservas confirmadas.</CardContent>
          </Card>
        ) : (
          <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
            {upcoming.map((booking) => {
              const resource = getResource(booking.resourceId)
              return (
                <li key={booking.id}>
                  <Link
                    to={`${BASE_PATH}/morador/reservas/${booking.id}`}
                    className="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:text-foreground tw:no-underline tw:hover:bg-accent"
                  >
                    <span className="tw:flex tw:flex-col">
                      <span className="tw:font-medium">{resource?.name}</span>
                      <span className="tw:text-sm tw:text-muted-foreground">
                        {formatShortDate(booking.date)} · {describeSchedule(booking, resource)}
                        {booking.guests.length > 0 && ` · ${booking.guests.length} convidados`}
                      </span>
                    </span>
                    <ChevronRight className="tw:size-4 tw:text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
