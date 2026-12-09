import { CalendarDays, Check, Clock3, ListChecks, MapPin, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { Booking } from "../../types"
import { formatBookingDate, formatBookingTimeInterval } from "../../utils/booking-datetime"
import { BOOKING_STATUS_LABELS, bookingHasGuestList, formatHoldDeadline, getBookingStatus } from "../../utils/booking-status"
import Tooltip from "../Tooltip/Tooltip"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"

interface ReservationPreviewCardProps {
  booking: Booking
  statusLabel?: string
  pending?: boolean
  onDelete?: (bookingId: string) => void
  isDeleting?: boolean
  onOpenDetails?: (booking: Booking) => void
}

export default function ReservationPreviewCard({ booking, statusLabel, pending, onDelete, isDeleting = false, onOpenDetails }: ReservationPreviewCardProps) {
  const { t } = useTranslation()
  const timeRange = booking.resourceType === "daily" ? t("BookingList.AllDay") : formatBookingTimeInterval(booking.startTime, booking.endTime)
  const status = getBookingStatus(booking)
  const isPending = pending ?? status !== "confirmed"
  const label = statusLabel ?? BOOKING_STATUS_LABELS[status]
  const showDetailsAction = Boolean(onOpenDetails) && (isPending || bookingHasGuestList(booking))

  return (
    <article className="reservation-preview-card tw:flex tw:min-w-0 tw:flex-col tw:gap-4 tw:rounded-lg tw:border tw:border-border tw:bg-background/50 tw:p-4">
      <div className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-2">
        <h4 className="tw:min-w-0 tw:break-words tw:text-sm tw:font-semibold">{booking.resourceName}</h4>
        <Badge variant="outline" className={isPending ? "tw:border-warning/20 tw:bg-warning/10 tw:text-foreground" : "tw:border-success/20 tw:bg-success/10 tw:text-success"}>
          {!isPending && <Check aria-hidden="true" />}{label}
        </Badge>
      </div>
      <div className="tw:flex tw:flex-col tw:gap-2 tw:text-sm tw:text-muted-foreground">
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
      {showDetailsAction && (
        <div className="tw:mt-auto tw:flex tw:flex-col tw:gap-2 tw:border-t tw:border-border tw:pt-3">
          {isPending && booking.holdExpiresAt && (
            <p className="tw:text-xs tw:text-muted-foreground">Conclua até {formatHoldDeadline(booking.holdExpiresAt)} para não perder a data.</p>
          )}
          <Button type="button" variant={isPending ? "default" : "outline"} size="sm" onClick={() => onOpenDetails?.(booking)}>
            <ListChecks aria-hidden="true" />
            {isPending ? "Concluir reserva" : `Lista de convidados (${booking.guestCount ?? 0})`}
          </Button>
        </div>
      )}
    </article>
  )
}
