import { Link } from "react-router-dom"
import { AlertCircle, ArrowRight, CalendarDays, ChevronRight, IdCard } from "lucide-react"
import QuickActionCard from "../../../components/QuickActionCard/QuickActionCard"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { formatRemaining, formatShortDate, toLocalISODate } from "../formatters"
import { getEffectiveStatus, RESIDENT, usePrototype } from "../prototypeStore"
import { BASE_PATH, describeSchedule, getPendingReason } from "../shared"

export function ResidentHome() {
  const { bookings, getResource, now, viewAs } = usePrototype()
  const mine = bookings.filter((booking) => booking.isMine)
  const pending = mine.filter((booking) => getEffectiveStatus(booking, now) === "pending")
  const upcoming = mine
    .filter((booking) => getEffectiveStatus(booking, now) === "confirmed" && booking.date >= toLocalISODate())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)

  return (
    <div className="shadcn-pilot tw:flex tw:min-w-0 tw:flex-col tw:gap-6">
      <header className="tw:flex tw:flex-col tw:gap-1">
        <h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Bem-vindo, {RESIDENT.name}</h2>
        <p className="tw:text-sm tw:text-muted-foreground">Apt 302 - Bloco 1</p>
      </header>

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

      <div className="tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[901px]:grid-cols-2">
        <QuickActionCard title="Nova Reserva" subtitle="Agendar quadra, salão ou churrasqueira" to={`${BASE_PATH}/morador/reservas`} icon={CalendarDays} />
        {viewAs === "admin" && (
          <QuickActionCard title="Funcionários" subtitle="Cadastrar porteiros e acessos" to={`${BASE_PATH}/admin/funcionarios`} icon={IdCard} tone="yellow" />
        )}
      </div>

      <Card className="tw:min-w-0">
        <CardHeader className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
          <CardTitle>
            <h3 className="tw:text-lg tw:font-semibold">Próximas reservas</h3>
          </CardTitle>
          <Button asChild variant="ghost" size="sm" className="tw:text-primary">
            <Link to={`${BASE_PATH}/morador/reservas`}>
              Ver todas <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="tw:text-sm tw:text-muted-foreground">Você ainda não tem reservas confirmadas.</p>
          ) : (
            <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
              {upcoming.map((booking) => {
                const resource = getResource(booking.resourceId)
                return (
                  <li key={booking.id}>
                    <Link
                      to={`${BASE_PATH}/morador/reservas/${booking.id}`}
                      className="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:p-3 tw:text-foreground tw:no-underline tw:hover:bg-accent"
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
        </CardContent>
      </Card>
    </div>
  )
}
