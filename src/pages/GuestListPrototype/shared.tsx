import type { ReactNode } from "react"
import { Badge } from "../../components/ui/badge"
import { formatHourRange } from "./formatters"
import { getEffectiveStatus, requiresGuestList, requiresPayment, type Booking, type Resource } from "./prototypeStore"

export const BASE_PATH = "/prototipo"

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-end tw:sm:justify-between">
      <div className="tw:flex tw:flex-col tw:gap-1">
        {eyebrow && <p className="tw:text-sm tw:font-semibold tw:text-primary">{eyebrow}</p>}
        <h1 className="tw:text-balance tw:text-2xl tw:font-semibold tw:tracking-tight tw:first-letter:uppercase">{title}</h1>
        {description && <p className="tw:text-pretty tw:text-sm tw:leading-relaxed tw:text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export const describeSchedule = (booking: Booking, resource: Resource | undefined) =>
  resource?.type === "hourly" && booking.startHour !== undefined && booking.endHour !== undefined ? formatHourRange(booking.startHour, booking.endHour) : "Dia inteiro"

export const getPendingReason = (booking: Booking, resource: Resource | undefined): string | null => {
  const needsPayment = requiresPayment(resource) && booking.payment !== "paid"
  const needsGuests = requiresGuestList(resource) && booking.guests.length === 0
  if (needsPayment && booking.payment === "processing") return needsGuests ? "Pagamento em confirmação · falta a lista" : "Pagamento em confirmação"
  if (needsPayment && needsGuests) return "Falta pagar e montar a lista"
  if (needsPayment) return "Falta o pagamento"
  if (needsGuests) return "Falta a lista de convidados"
  return null
}

export function BookingStatusBadge({ booking, now }: { booking: Booking; now: number }) {
  const status = getEffectiveStatus(booking, now)
  if (status === "confirmed") return <Badge className="tw:bg-success/15 tw:text-success">Confirmada</Badge>
  if (status === "expired") return <Badge variant="outline" className="tw:text-muted-foreground">Expirada</Badge>
  return <Badge className="tw:border-warning/40 tw:bg-warning/15 tw:text-foreground">Pendente</Badge>
}
