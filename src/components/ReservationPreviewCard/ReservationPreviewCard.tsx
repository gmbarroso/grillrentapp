import { CalendarDays, Check, Clock3, MapPin, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { Booking } from "../../types"
import { formatBookingDate, formatBookingTimeInterval } from "../../utils/booking-datetime"
import Tooltip from "../Tooltip/Tooltip"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"

interface ReservationPreviewCardProps {
  booking: Booking
  statusLabel: string
  pending?: boolean
  onDelete?: (bookingId: string) => void
  isDeleting?: boolean
}

export default function ReservationPreviewCard({ booking, statusLabel, pending = false, onDelete, isDeleting = false }: ReservationPreviewCardProps) {
  const { t } = useTranslation()
  const timeRange = booking.resourceType === "daily" ? t("BookingList.AllDay") : formatBookingTimeInterval(booking.startTime, booking.endTime)

  return (
    <article className="reservation-preview-card tw:min-w-0 tw:space-y-4 tw:rounded-lg tw:border tw:border-border tw:bg-background/50 tw:p-4">
      <div className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-2">
        <h4 className="tw:min-w-0 tw:break-words tw:text-sm tw:font-semibold">{booking.resourceName}</h4>
        <Badge variant="outline" className={pending ? "tw:border-warning/20 tw:bg-warning/10 tw:text-foreground" : "tw:border-success/20 tw:bg-success/10 tw:text-success"}>
          {!pending && <Check aria-hidden="true" />}{statusLabel}
        </Badge>
      </div>
      <div className="tw:space-y-2 tw:text-sm tw:text-muted-foreground">
        <p className="tw:flex tw:items-center tw:gap-2"><CalendarDays className="tw:size-4 tw:shrink-0" aria-hidden="true" />{formatBookingDate(booking.startTime, "pt-BR")}</p>
        <p className="tw:flex tw:items-center tw:gap-2"><Clock3 className="tw:size-4 tw:shrink-0" aria-hidden="true" />{timeRange}</p>
        <div className="tw:flex tw:min-h-8 tw:items-center tw:justify-between tw:gap-2">
          <p className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
            <MapPin className="tw:size-4 tw:shrink-0" aria-hidden="true" />Apto {booking.userApartment} Bl. {booking.userBlock}
            {booking.bookedOnBehalf?.trim() && <Tooltip content={t("BookingList.BookedOnBehalf", { apartment: booking.bookedOnBehalf })} iconText="!" />}
          </p>
          {onDelete && <Button type="button" variant="ghost" size="icon-sm" className="tw:shrink-0 tw:text-destructive tw:hover:bg-destructive/10 tw:hover:text-destructive" onClick={() => onDelete(booking.id)} disabled={isDeleting} aria-label="Cancelar reserva"><Trash2 aria-hidden="true" /></Button>}
        </div>
      </div>
    </article>
  )
}
