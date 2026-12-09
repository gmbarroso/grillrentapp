import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import ReservationPreviewCard from "../ReservationPreviewCard/ReservationPreviewCard"
import type { Booking } from "../../types"
import { Button } from "../ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"

interface MyNextBookedDatesProps {
  bookings: Booking[]
  title?: string
  headingLevel?: "h2" | "h3"
  actionLabel?: string
  onActionClick?: () => void
  emptyMessage?: string
  emptyActionLabel?: string
  layout?: "grid" | "carousel"
  id?: string
  onDeleteBooking?: (bookingId: string) => void
  isDeletingBooking?: boolean
  onOpenBookingDetails?: (booking: Booking) => void
}

export default function MyNextBookedDates({ bookings, title = "Minhas próximas reservas", headingLevel: Heading = "h3", actionLabel, onActionClick, emptyMessage = "Você não tem reservas.", emptyActionLabel, layout = "grid", id, onDeleteBooking, isDeletingBooking = false, onOpenBookingDetails }: MyNextBookedDatesProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const viewportId = useId()
  const [scrollState, setScrollState] = useState({ overflow: false, previous: false, next: false })

  const updateScrollState = useCallback(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const maximum = Math.max(0, viewport.scrollWidth - viewport.clientWidth)
    const nextState = {
      overflow: maximum > 1,
      previous: viewport.scrollLeft > 1,
      next: viewport.scrollLeft < maximum - 1,
    }
    setScrollState((current) => current.overflow === nextState.overflow && current.previous === nextState.previous && current.next === nextState.next ? current : nextState)
  }, [])

  useEffect(() => {
    if (layout !== "carousel") return
    const viewport = viewportRef.current
    if (!viewport) return

    updateScrollState()
    const observer = new ResizeObserver(updateScrollState)
    observer.observe(viewport)
    for (const slide of viewport.children) observer.observe(slide)
    viewport.addEventListener("scroll", updateScrollState, { passive: true })
    return () => {
      observer.disconnect()
      viewport.removeEventListener("scroll", updateScrollState)
    }
  }, [bookings, layout, updateScrollState])

  const scrollBookings = (direction: -1 | 1) => {
    const viewport = viewportRef.current
    const slide = viewport?.firstElementChild as HTMLElement | null
    if (!viewport || !slide) return
    const gap = Number.parseFloat(getComputedStyle(viewport).columnGap) || 0
    const step = slide.getBoundingClientRect().width + gap
    const visibleCards = Math.max(1, Math.floor(viewport.clientWidth / step))
    viewport.scrollBy({
      left: direction * step * visibleCards,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  const handleViewportKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !scrollState.overflow) return
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault()
      scrollBookings(event.key === "ArrowLeft" ? -1 : 1)
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault()
      event.currentTarget.scrollTo({ left: event.key === "Home" ? 0 : event.currentTarget.scrollWidth, behavior: "instant" })
    }
  }

  return (
    <Card as="section" className="next-booked-dates tw:min-w-0" id={id}>
      <CardHeader className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
        <CardTitle><Heading className="tw:text-lg tw:font-semibold">{title}</Heading></CardTitle>
        <div className="tw:flex tw:items-center tw:gap-2">
          {actionLabel && onActionClick && <Button variant="ghost" size="sm" onClick={onActionClick} className="tw:text-primary">{actionLabel}<ArrowRight aria-hidden="true" /></Button>}
          {layout === "carousel" && scrollState.overflow && <>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Ver reservas anteriores" title="Ver reservas anteriores" aria-controls={viewportId} disabled={!scrollState.previous} onClick={() => scrollBookings(-1)}><ChevronLeft aria-hidden="true" /></Button>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Ver próximas reservas" title="Ver próximas reservas" aria-controls={viewportId} disabled={!scrollState.next} onClick={() => scrollBookings(1)}><ChevronRight aria-hidden="true" /></Button>
          </>}
        </div>
      </CardHeader>
      <CardContent className="tw:min-w-0">
        {bookings.length ? <>
          <div
            ref={viewportRef}
            id={viewportId}
            role={layout === "carousel" ? "region" : undefined}
            aria-label={layout === "carousel" ? "Lista de próximas reservas" : undefined}
            tabIndex={layout === "carousel" ? 0 : undefined}
            onKeyDown={layout === "carousel" ? handleViewportKeyDown : undefined}
            className={layout === "carousel"
              ? "tw:flex tw:min-w-0 tw:snap-x tw:snap-mandatory tw:items-stretch tw:gap-4 tw:overflow-x-auto tw:overscroll-x-contain tw:rounded-lg tw:pb-2 tw:[scrollbar-width:thin] tw:focus-visible:outline-2 tw:focus-visible:outline-ring"
              : "tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[1100px]:grid-cols-2"}
          >
            {bookings.map((booking) => layout === "carousel"
              ? <div key={booking.id} className="tw:w-[min(100%,340px)] tw:shrink-0 tw:snap-start tw:[&>article]:h-full"><ReservationPreviewCard booking={booking} onDelete={onDeleteBooking} isDeleting={isDeletingBooking} onOpenDetails={onOpenBookingDetails} /></div>
              : <ReservationPreviewCard key={booking.id} booking={booking} onDelete={onDeleteBooking} isDeleting={isDeletingBooking} onOpenDetails={onOpenBookingDetails} />)}
          </div>
          {layout === "carousel" && scrollState.overflow && <p className="tw:mt-2 tw:text-xs tw:text-muted-foreground">Use as setas ou deslize para ver mais reservas.</p>}
        </> : (
          <div className="tw:flex tw:flex-col tw:items-center tw:gap-3 tw:rounded-lg tw:border tw:border-dashed tw:border-border tw:py-8 tw:text-center">
            <CalendarDays className="tw:size-7 tw:text-muted-foreground" aria-hidden="true" />
            <p className="tw:text-sm tw:text-muted-foreground">{emptyMessage}</p>
            {emptyActionLabel && onActionClick && <Button variant="outline" size="sm" onClick={onActionClick}>{emptyActionLabel}</Button>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
