import type { ReactNode } from "react"
import { CalendarDays, CheckCircle2, Circle, CreditCard, Users } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { GuestListEditor } from "./GuestListEditor"
import { formatEventDate } from "./formatters"
import { usePrototype } from "./prototypeStore"

function ChecklistItem({ done, title, description, action }: { done: boolean; title: string; description: string; action?: ReactNode }) {
  return (
    <li className="tw:flex tw:items-start tw:gap-3">
      {done ? <CheckCircle2 className="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-success" aria-hidden="true" /> : <Circle className="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-muted-foreground" aria-hidden="true" />}
      <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-0.5">
        <p className="tw:text-sm tw:font-medium">
          {title} <span className="tw:sr-only">{done ? "(concluído)" : "(pendente)"}</span>
        </p>
        <p className="tw:text-sm tw:text-muted-foreground">{description}</p>
      </div>
      {action}
    </li>
  )
}

export function ResidentBookingView({ onOpenDoorman }: { onOpenDoorman: () => void }) {
  const { events, residentEventId, markPaid, confirmEvent } = usePrototype()
  const event = events.find((item) => item.id === residentEventId)
  if (!event) return null

  const hasGuests = event.guests.length > 0
  const canConfirm = event.isPaid && hasGuests && !event.isConfirmed

  return (
    <div className="tw:flex tw:flex-col tw:gap-6">
      <div className="tw:flex tw:flex-col tw:gap-1">
        <p className="tw:text-sm tw:font-semibold tw:text-primary">Reserva de dia inteiro</p>
        <h2 className="tw:text-balance tw:text-2xl tw:font-semibold tw:tracking-tight">{event.resourceName}</h2>
        <p className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:text-muted-foreground">
          <CalendarDays className="tw:size-4" aria-hidden="true" /> {formatEventDate(event.date)} · {event.unit}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="tw:text-base">Para confirmar a reserva</CardTitle>
        </CardHeader>
        <CardContent className="tw:flex tw:flex-col tw:gap-5">
          <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-4 tw:p-0">
            <ChecklistItem
              done={event.isPaid}
              title="Pagamento da taxa"
              description={event.isPaid ? "Pagamento recebido." : "A taxa de uso do salão ainda não foi paga."}
              action={
                !event.isPaid && (
                  <Button type="button" variant="outline" size="sm" onClick={() => markPaid(event.id)}>
                    <CreditCard aria-hidden="true" /> Simular pagamento
                  </Button>
                )
              }
            />
            <ChecklistItem
              done={hasGuests}
              title="Lista de convidados"
              description={hasGuests ? `${event.guests.length} ${event.guests.length === 1 ? "convidado" : "convidados"} na lista.` : "Adicione quem vai entrar pela portaria."}
            />
          </ul>

          {event.isConfirmed ? (
            <div className="tw:flex tw:flex-col tw:gap-3 tw:rounded-lg tw:bg-success/10 tw:p-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
              <p className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-medium">
                <CheckCircle2 className="tw:size-4 tw:text-success" aria-hidden="true" /> Reserva confirmada. A portaria já vê sua lista.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={onOpenDoorman}>Ver como porteiro</Button>
            </div>
          ) : (
            <div className="tw:flex tw:flex-col tw:gap-2">
              <Button type="button" className="tw:h-11" disabled={!canConfirm} onClick={() => confirmEvent(event.id)}>
                Confirmar reserva
              </Button>
              {!canConfirm && (
                <p className="tw:text-center tw:text-xs tw:text-muted-foreground">
                  {!event.isPaid && !hasGuests ? "Faça o pagamento e adicione convidados para liberar a confirmação." : !event.isPaid ? "Falta o pagamento para liberar a confirmação." : "Adicione pelo menos um convidado para liberar a confirmação."}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="tw:flex tw:items-center tw:gap-2 tw:text-base">
            <Users className="tw:size-4 tw:text-primary" aria-hidden="true" /> Lista de convidados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GuestListEditor event={event} />
        </CardContent>
      </Card>
    </div>
  )
}
