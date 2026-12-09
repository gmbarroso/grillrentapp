import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, CheckCircle2, Circle, Clock, CreditCard, Loader2, Users } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { GuestListEditor } from "../GuestListEditor"
import { formatCurrency, formatEventDate, formatRemaining, toLocalISODate } from "../formatters"
import { getEffectiveStatus, requiresGuestList, requiresPayment, usePrototype, type Booking, type Resource } from "../prototypeStore"
import { BASE_PATH, BookingStatusBadge, describeSchedule } from "../shared"

type StepState = "done" | "waiting" | "todo"

function Step({ state, title, description, children }: { state: StepState; title: string; description: string; children?: ReactNode }) {
  const icon =
    state === "done" ? (
      <CheckCircle2 className="tw:size-5 tw:text-success" aria-hidden="true" />
    ) : state === "waiting" ? (
      <Loader2 className="tw:size-5 tw:animate-spin tw:text-primary tw:motion-reduce:animate-none" aria-hidden="true" />
    ) : (
      <Circle className="tw:size-5 tw:text-muted-foreground" aria-hidden="true" />
    )
  return (
    <li className="tw:flex tw:items-start tw:gap-3">
      <span className="tw:mt-0.5 tw:shrink-0">{icon}</span>
      <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-2">
        <div className="tw:flex tw:flex-col tw:gap-0.5">
          <p className="tw:text-sm tw:font-medium">
            {title} <span className="tw:sr-only">({state === "done" ? "concluído" : state === "waiting" ? "aguardando" : "pendente"})</span>
          </p>
          <p className="tw:text-pretty tw:text-sm tw:leading-relaxed tw:text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </li>
  )
}

function PaymentStep({ booking, resource }: { booking: Booking; resource: Resource }) {
  const { startPayment, confirmPaymentNow } = usePrototype()
  const fee = formatCurrency(resource.feeCents)

  if (booking.payment === "paid") return <Step state="done" title={`Taxa de ${fee}`} description="Pagamento confirmado pela Stripe." />
  if (booking.payment === "processing") {
    return (
      <Step
        state="waiting"
        title={`Taxa de ${fee}`}
        description="Pagamento enviado. Aguardando a confirmação da Stripe, o que pode levar alguns minutos. Você pode sair desta tela e montar a lista enquanto isso."
      >
        <button type="button" onClick={() => confirmPaymentNow(booking.id)} className="tw:self-start tw:text-xs tw:font-medium tw:text-primary tw:underline tw:underline-offset-4">
          Simular confirmação agora (protótipo)
        </button>
      </Step>
    )
  }
  return (
    <Step state="todo" title={`Taxa de ${fee}`} description="Pague a taxa de uso do espaço.">
      <Button type="button" className="tw:h-10 tw:self-start" onClick={() => startPayment(booking.id)}>
        <CreditCard aria-hidden="true" /> Pagar {fee}
      </Button>
    </Step>
  )
}

export function BookingDetail() {
  const { bookingId } = useParams()
  const { bookings, getResource, now } = usePrototype()
  const booking = bookings.find((item) => item.id === bookingId && item.isMine)
  const resource = booking ? getResource(booking.resourceId) : undefined

  if (!booking || !resource) {
    return (
      <div className="tw:flex tw:flex-col tw:gap-3">
        <p className="tw:text-sm tw:text-muted-foreground">Reserva não encontrada.</p>
        <Link to={`${BASE_PATH}/morador/reservas`} className="tw:text-sm tw:font-medium tw:text-primary">Voltar para minhas reservas</Link>
      </div>
    )
  }

  const status = getEffectiveStatus(booking, now)
  const needsPayment = requiresPayment(resource)
  const needsGuests = requiresGuestList(resource)
  const canEditGuests = needsGuests && status !== "expired" && booking.date >= toLocalISODate()

  return (
    <div className="tw:flex tw:flex-col tw:gap-6">
      <Link to={`${BASE_PATH}/morador/reservas`} className="tw:flex tw:items-center tw:gap-1 tw:self-start tw:text-sm tw:text-muted-foreground tw:no-underline tw:hover:text-foreground">
        <ArrowLeft className="tw:size-4" aria-hidden="true" /> Minhas reservas
      </Link>

      <div className="tw:flex tw:flex-col tw:gap-1">
        <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          <h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">{resource.name}</h2>
          <BookingStatusBadge booking={booking} now={now} />
        </div>
        <p className="tw:text-sm tw:text-muted-foreground tw:first-letter:uppercase">
          {formatEventDate(booking.date)} · {describeSchedule(booking, resource)} · {booking.unit}
        </p>
      </div>

      {status === "pending" && (
        <Card>
          <CardHeader className="tw:flex tw:flex-row tw:items-center tw:justify-between tw:gap-3">
            <CardTitle className="tw:text-base">Conclua para confirmar</CardTitle>
            {booking.expiresAt && (
              <span className="tw:flex tw:items-center tw:gap-1 tw:text-xs tw:text-muted-foreground">
                <Clock className="tw:size-3.5" aria-hidden="true" /> Expira em {formatRemaining(new Date(booking.expiresAt).getTime() - now)}
              </span>
            )}
          </CardHeader>
          <CardContent className="tw:flex tw:flex-col tw:gap-5">
            <ol className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-5 tw:p-0">
              {needsPayment && <PaymentStep booking={booking} resource={resource} />}
              {needsGuests && (
                <Step
                  state={booking.guests.length > 0 ? "done" : "todo"}
                  title="Lista de convidados"
                  description={booking.guests.length > 0 ? `${booking.guests.length} ${booking.guests.length === 1 ? "convidado" : "convidados"} na lista.` : "Adicione quem vai entrar pela portaria, logo abaixo."}
                />
              )}
            </ol>
            <p className="tw:rounded-lg tw:bg-muted tw:p-3 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
              A reserva é confirmada automaticamente quando todos os itens estiverem concluídos. Se o prazo acabar antes, a data volta a ficar livre.
            </p>
          </CardContent>
        </Card>
      )}

      {status === "confirmed" && (
        <div className="tw:flex tw:items-center tw:gap-2 tw:rounded-xl tw:bg-success/10 tw:p-4 tw:text-sm tw:font-medium">
          <CheckCircle2 className="tw:size-5 tw:shrink-0 tw:text-success" aria-hidden="true" />
          {needsGuests ? "Reserva confirmada. A portaria já vê sua lista e você pode atualizá-la até o dia do evento." : "Reserva confirmada."}
        </div>
      )}

      {status === "expired" && (
        <div className="tw:rounded-xl tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">
          O prazo para concluir esta reserva acabou e a data foi liberada. Faça uma nova reserva se ainda quiser usar o espaço.
        </div>
      )}

      {canEditGuests && (
        <Card>
          <CardHeader>
            <CardTitle className="tw:flex tw:items-center tw:gap-2 tw:text-base">
              <Users className="tw:size-4 tw:text-primary" aria-hidden="true" /> Lista de convidados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GuestListEditor booking={booking} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
