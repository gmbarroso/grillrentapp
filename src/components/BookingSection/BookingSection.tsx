import { useReservationAccess } from '../../hooks/booking/useReservationAccess'
import { useReservationPaymentCatalog } from '../../hooks/booking/useReservationPaymentCatalog'
import PaidReservationConfirmation from './PaidReservationConfirmation'
import { paidReservationInterval, money } from '../../utils/reservationPayments'
import { Switch } from "../ui/switch"
"use client"

import { Card as UiCard } from "../ui/card"
import { Button as UiButton } from "../ui/button"
import { Input as UiInput } from "../ui/input"
import { Badge as UiBadge } from "../ui/badge"

import type React from "react"
import { useState, useEffect, useCallback, useMemo } from "react"
import { CalendarDays, Clock3, RefreshCw, Trash2, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useAllResources } from "../../hooks/resource/useAllResources"
import { useCreateBooking } from "../../hooks/booking/useCreateBooking"
import { useCreateBatchBooking } from "../../hooks/booking/useCreateBatchBooking"
import { useDeleteBooking } from "../../hooks/booking/useDeleteBooking"
import { useReservedTimes } from "../../hooks/booking/useReservedTimes"
import { useAllBookings } from "../../hooks/booking/useAllBookings"
import { useToast } from "../../context/ToastContext"
import { useAuth } from "../../context/AuthContext"
import type { Resource } from "../../types"
import type { BatchBookingResponse, Booking, BookingSectionProps } from "../../types"
import { formatBookingDateKey, formatBookingHourSlot, BOOKING_DISPLAY_TIMEZONE } from "../../utils/booking-datetime"
import { Modal, Drawer, Calendar, Tooltip, Button, SchedulerSlotsSkeleton } from "../"
import { styles as uiStyles } from "./BookingSection.styles"

interface PendingBookingData {
  resourceId: string
  startTime: string
  endTime: string
  needTablesAndChairs: boolean
  bookedOnBehalf?: string
}

interface PendingHourlyBookingSelection {
  slot: string
  startHour: number
  endHour: number
}

const timeSlots = Array.from({ length: 15 }, (_, i) => {
  const hour = i + 7
  return {
    value: `${hour.toString().padStart(2, "0")}:00`,
    label: `${hour.toString().padStart(2, "0")}:00h - ${(hour + 1).toString().padStart(2, "0")}:00h`,
  }
})

const formatPtDateTitle = (date: Date) => {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const sameDateKey = (iso: string, key: string) => formatBookingDateKey(new Date(iso)) === key

const isSameUnit = (booking: Booking, apartment?: string, block?: number) =>
  booking.userApartment === apartment && Number(booking.userBlock) === Number(block)

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BOOKING_DISPLAY_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

const SAO_PAULO_UTC_OFFSET_HOURS = 3

const toSaoPauloUtcInstant = (date: Date, hour: number, minute: number = 0) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hour + SAO_PAULO_UTC_OFFSET_HOURS, minute, 0, 0))

const bookingOwnerLabel = (booking: Booking) => `apt. ${booking.userApartment} bl. ${booking.userBlock}`

const bookingDetailsTooltip = (booking: Booking) => {
  const lines = [`Reservado pelo ${bookingOwnerLabel(booking)}`]
  if (booking.bookedOnBehalf?.trim()) {
    lines.push(`Reserva em nome de ${booking.bookedOnBehalf}`)
  }
  return lines.join(" • ")
}

const formatPanelDateLabel = (date: Date) => {
  const text = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const formatPanelResultDate = (dateIso: string) => {
  const date = new Date(dateIso)
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "short",
  }).format(date)
}

const formatPanelTimeRange = (startIso: string, endIso: string) => {
  const format = (value: string) =>
    new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: BOOKING_DISPLAY_TIMEZONE,
    }).format(new Date(value))
  return `${format(startIso)} — ${format(endIso)}h`
}

const BookingSection: React.FC<BookingSectionProps> = ({ token, onBookingCreated }) => {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const { user } = useAuth()
  const { canReserve, message: accessMessage, refreshAccess } = useReservationAccess()

  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [needTablesAndChairs, setNeedTablesAndChairs] = useState(false)
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState(false)
  const [bookedOnBehalf, setBookedOnBehalf] = useState("")
  const [pendingBookingData, setPendingBookingData] = useState<PendingBookingData | null>(null)
  const [isConfirmBookingPanelOpen, setIsConfirmBookingPanelOpen] = useState(false)
  const [isRecurringEnabled, setIsRecurringEnabled] = useState(false)
  const [pendingHourlySelection, setPendingHourlySelection] = useState<PendingHourlyBookingSelection | null>(null)
  const [recurringSelectedDates, setRecurringSelectedDates] = useState<Date[]>([])
  const [batchBookingResult, setBatchBookingResult] = useState<BatchBookingResponse | null>(null)
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null)

  const { data: resources, error: resourcesError } = useAllResources(token)
  const selectedResource = useMemo(() => {
    const available = (resources ?? []) as Resource[]
    return available.find(resource => resource.id === selectedResourceId)
      ?? available.find(resource => resource.type === "hourly")
      ?? available[0]
      ?? null
  }, [resources, selectedResourceId])
  const selectedOption = selectedResource?.type ?? "hourly"
  const {
    reservedIntervals,
    reservedTimes: unavailableTimes,
    reservedTimeDetails,
    reservedDays,
    reservedDayDetails,
    isLoading: isLoadingTimes,
    error: timesError,
  } = useReservedTimes(selectedResource?.type, selectedDate, selectedResource?.id)

  const { createBooking, isLoading: isCreatingBooking } = useCreateBooking(token)
  const { createBatchBooking, isLoading: isCreatingBatchBooking } = useCreateBatchBooking(token)
  const { deleteBooking, isLoading: isDeletingBooking } = useDeleteBooking(token)
  const { bookings, refreshBookings } = useAllBookings({ initialLimit: 1000 })

  const selectedDateKey = useMemo(() => formatBookingDateKey(selectedDate), [selectedDate])

  const { data: paymentCatalog } = useReservationPaymentCatalog()
  const paymentDocument = paymentCatalog?.document ?? null
  const paymentTimeZone = paymentCatalog?.timeZone || 'America/Sao_Paulo'
  const paymentPolicies = paymentCatalog?.policies ?? []
  const paidPolicy = paymentPolicies.find(policy => policy.resourceId === selectedResource?.id && policy.pricing.mode !== 'free')
  const resourceTimeSlots = useMemo(() => {
    if (!paidPolicy || selectedOption !== 'hourly') return timeSlots
    const duration = paidPolicy.pricing.blockMinutes || 60
    const label = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2,'0')}:${String(minute % 60).padStart(2,'0')}`
    const slots: {value: string; label: string}[] = []
    for (let minute = 7 * 60; minute + duration <= 22 * 60; minute += duration)
      slots.push({value:label(minute), label:`${label(minute)}h - ${label(minute + duration)}h`})
    return slots
  }, [paidPolicy, selectedOption])
  const selectedResourceLabel = useMemo(
    () => selectedResource?.name?.trim() || t(`Resource.${selectedOption}`),
    [selectedOption, selectedResource?.name, t],
  )
  useEffect(() => {
    setNeedTablesAndChairs(false)
    setPendingBookingData(null)
    setIsConfirmBookingPanelOpen(false)
    setIsAgreementModalOpen(false)
    setPendingHourlySelection(null)
    setRecurringSelectedDates([])
    setIsRecurringEnabled(false)
    setBatchBookingResult(null)
  }, [selectedResource?.id])

  const selectedResourceDescription = useMemo(
    () => selectedResource?.description?.trim() || "",
    [selectedResource?.description],
  )

  const resourceBookings = useMemo(() => {
    const now = new Date()
    return bookings
      .filter((booking) => booking.resourceId === selectedResource?.id)
      .filter((booking) => new Date(booking.endTime).getTime() > now.getTime())
  }, [bookings, selectedResource?.id])

  const dayBookings = useMemo(
    () =>
      resourceBookings
        .filter((booking) => sameDateKey(booking.startTime, selectedDateKey))
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [resourceBookings, selectedDateKey],
  )

  const hourlyBookingByHour = useMemo(() => {
    const map = new Map<string, Booking>()
    dayBookings.forEach((booking) => {
      map.set(formatBookingHourSlot(booking.startTime), booking)
    })
    return map
  }, [dayBookings])

  const dailyBooking = selectedOption === "daily" ? dayBookings[0] ?? null : null
  const isDailyBookingClosedForSelectedDate = useMemo(() => {
    if (selectedOption !== "daily") return false

    const now = new Date()
    const selectedDayKey = selectedDateKey
    const todayKey = dayFormatter.format(now)
    return selectedDayKey === todayKey
  }, [selectedDateKey, selectedOption])

  const canDeleteBooking = useCallback(
    (booking: Booking) => {
      if (!user) return false
      return booking.userId === user.id || isSameUnit(booking, user.apartment, user.block) || user.role === "admin"
    },
    [user],
  )

  const isPastSlotForSelectedDate = (slot: string) => {
    if (selectedOption !== "hourly") return false

    const now = new Date()
    const dayFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: BOOKING_DISPLAY_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    const selectedDayKey = dayFormatter.format(selectedDate)
    const todayKey = dayFormatter.format(now)
    if (selectedDayKey !== todayKey) return false

    const [slotHourText] = slot.split(":")
    const slotHour = Number.parseInt(slotHourText, 10)
    const nowHour = Number.parseInt(
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hour12: false,
        timeZone: BOOKING_DISPLAY_TIMEZONE,
      }).format(now),
      10,
    )
    return slotHour <= nowHour
  }

  useEffect(() => {
    if (resourcesError) {
      showToast(t("ErrorLoadingResources"), "error")
    }
  }, [resourcesError, showToast, t])

  useEffect(() => {
    if (timesError && !(selectedOption === "hourly" && !selectedDate)) {
      showToast(t("ErrorFetchingSlots"), "error")
    }
  }, [timesError, selectedDate, selectedOption, showToast, t])

  const buildBookingPayload = (slot?: string | null): PendingBookingData | null => {
    if (!canReserve) { showToast(accessMessage, "error"); return null }
    if (!selectedResource) return null
    if (paidPolicy) {
      if (selectedOption === 'hourly' && !slot) return null
      return { ...paidReservationInterval(paidPolicy, selectedDateKey, slot || '00:00', paymentTimeZone), needTablesAndChairs: selectedOption === 'daily' ? needTablesAndChairs : false }
    }

    const now = new Date()
    const todayInSaoPauloKey = dayFormatter.format(now)
    const isSelectedDateTodayInSaoPaulo = selectedDateKey === todayInSaoPauloKey
    let startTime: Date
    let endTime: Date

    if (selectedOption === "hourly") {
      if (!slot) return null
      const [hourText] = slot.split(":")
      const hour = Number.parseInt(hourText, 10)
      startTime = toSaoPauloUtcInstant(selectedDate, hour)
      endTime = toSaoPauloUtcInstant(selectedDate, hour + 1)
    } else {
      startTime = toSaoPauloUtcInstant(selectedDate, 7)
      endTime = toSaoPauloUtcInstant(selectedDate, 22)
    }

    if (selectedOption === "daily" && isSelectedDateTodayInSaoPaulo) {
      showToast(t("ErrorBookingClosedForToday"), "error")
      return null
    }

    return {
      resourceId: selectedResource.id,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      needTablesAndChairs: selectedOption === "daily" ? needTablesAndChairs : false,
      ...(bookedOnBehalf ? { bookedOnBehalf } : {}),
    }
  }

  const openConfirmBookingModal = (slot?: string | null) => {
    const payload = buildBookingPayload(slot)
    if (!payload) return

    if (selectedOption === "hourly" && slot) {
      const [hourText] = slot.split(":")
      const hour = Number.parseInt(hourText, 10)
      setPendingHourlySelection({
        slot,
        startHour: hour,
        endHour: hour + 1,
      })
      setRecurringSelectedDates([new Date(selectedDate)])
      setIsRecurringEnabled(false)
      setBatchBookingResult(null)
    } else {
      setPendingHourlySelection(null)
      setRecurringSelectedDates([])
      setIsRecurringEnabled(false)
      setBatchBookingResult(null)
    }

    setPendingBookingData(payload)
    setIsConfirmBookingPanelOpen(true)
  }

  const handleConfirmBooking = async () => {
    if (!pendingBookingData) return
    if (!canReserve) { showToast(accessMessage, "error"); return }

    try {
      if (selectedOption === "hourly" && isRecurringEnabled && pendingHourlySelection) {
        const uniqueDateKeys = new Set<string>()
        const batchSlots = recurringSelectedDates
          .map((date) => {
            const key = formatBookingDateKey(date)
            if (uniqueDateKeys.has(key)) return null
            uniqueDateKeys.add(key)
            const startTime = toSaoPauloUtcInstant(date, pendingHourlySelection.startHour)
            const endTime = toSaoPauloUtcInstant(date, pendingHourlySelection.endHour)
            return {
              startTime: startTime.toISOString(),
              endTime: endTime.toISOString(),
            }
          })
          .filter((slot): slot is { startTime: string; endTime: string } => Boolean(slot))
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

        if (batchSlots.length === 0) {
          showToast("Selecione ao menos uma data para confirmar", "error")
          return
        }

        const result = await createBatchBooking({
          resourceId: pendingBookingData.resourceId,
          slots: batchSlots,
          needTablesAndChairs: false,
          ...(bookedOnBehalf ? { bookedOnBehalf } : {}),
        })

        setBatchBookingResult(result)
        await refreshBookings()
        await onBookingCreated()
        if (result.summary.created > 0) {
          showToast(
            result.summary.skipped > 0
              ? `${result.summary.created} reservas confirmadas. ${result.summary.skipped} não foram criadas.`
              : `${result.summary.created} reservas confirmadas.`,
            "success",
          )
        } else {
          showToast("Nenhuma data foi reservada.", "error")
        }
        setBookedOnBehalf("")
        return
      }

      await createBooking(pendingBookingData)
      await refreshBookings()
      await onBookingCreated()
      showToast(t("BookingCreatedSuccess"), "success")
      setNeedTablesAndChairs(false)
      setBookedOnBehalf("")
      setIsConfirmBookingPanelOpen(false)
      setPendingBookingData(null)
      setPendingHourlySelection(null)
      setRecurringSelectedDates([])
      setBatchBookingResult(null)
    } catch (error) {
      console.error("Error creating booking:", error)
      const message = error instanceof Error && error.message ? error.message : t("ErrorCreatingBooking")
      showToast(message, "error")
    }
  }

  const handleDeleteCurrentBooking = async () => {
    if (!bookingToDelete) return
    if (bookings.find(b => b.id === bookingToDelete.id)?.requiresPaymentManagement) { window.location.assign('/reservation-payments'); return }
    const result = await deleteBooking(bookingToDelete.id)
    if (result.success) {
      await refreshBookings()
      await onBookingCreated()
      showToast(t("BookingList.DeleteSuccess"), "success")
    } else {
      showToast(t("BookingList.DeleteError"), "error")
    }
    setBookingToDelete(null)
  }

  const closeConfirmBookingPanel = useCallback(() => {
    setIsConfirmBookingPanelOpen(false)
    setPendingBookingData(null)
    setPendingHourlySelection(null)
    setRecurringSelectedDates([])
    setIsRecurringEnabled(false)
    setBatchBookingResult(null)
  }, [])

  const toggleRecurringDate = useCallback((date: Date) => {
    const dateKey = formatBookingDateKey(date)
    setRecurringSelectedDates((prev) => {
      const exists = prev.some((item) => formatBookingDateKey(item) === dateKey)
      if (exists) {
        if (prev.length === 1) return prev
        return prev.filter((item) => formatBookingDateKey(item) !== dateKey)
      }
      return [...prev, new Date(date)]
    })
  }, [])

  const removeRecurringDate = useCallback((dateKey: string) => {
    setRecurringSelectedDates((prev) => {
      if (prev.length === 1) return prev
      return prev.filter((item) => formatBookingDateKey(item) !== dateKey)
    })
  }, [])

  const recurringDatesSorted = useMemo(
    () =>
      [...recurringSelectedDates].sort((a, b) => a.getTime() - b.getTime()),
    [recurringSelectedDates],
  )

  const rules = useMemo(() => {
    const content = t(`Card.${selectedOption === "hourly" ? "TennisContent" : "GrillContent"}`, {
      returnObjects: true,
    }) as string[]
    return content
  }, [selectedOption, t])

  const recurringButtonLabel = useMemo(() => {
    if (!(selectedOption === "hourly" && isRecurringEnabled)) {
      return "Confirmar reserva"
    }
    return `Confirmar ${recurringDatesSorted.length} ${recurringDatesSorted.length === 1 ? "reserva" : "reservas"}`
  }, [isRecurringEnabled, recurringDatesSorted.length, selectedOption])

  return (
    <UiCard as="section" className={uiStyles("booking-section booking-scheduler")}>
      <div className={uiStyles("scheduler-tabs")} role="group" aria-label="Recurso para reserva">
        {(resources ?? []).map((resource: Resource) => (
          <Button
            key={resource.id}
            type="button"
            variant={selectedResource?.id === resource.id ? "primary" : "secondary"}
            aria-pressed={selectedResource?.id === resource.id}
            className="tw:h-auto tw:min-h-10 tw:min-w-0 tw:whitespace-normal tw:break-words tw:py-2 tw:font-semibold"
            onClick={() => setSelectedResourceId(resource.id)}
          >
            {resource.name?.trim() || t(`Resource.${resource.type}`)}
          </Button>
        ))}
      </div>

      {!canReserve && accessMessage && <div role="status" className="tw:mb-4 tw:space-y-2 tw:rounded-lg tw:border tw:border-warning/40 tw:bg-warning/10 tw:p-4 tw:text-sm"><p>{accessMessage}</p><button type="button" className="tw:text-primary tw:underline" onClick={() => void refreshAccess()}>Atualizar situação</button></div>}
      <div className={uiStyles("scheduler-content")}>
        <div className={uiStyles("scheduler-main")}>
          <div className={uiStyles("scheduler-day-title")}>
            <CalendarDays size={16} />
            <strong>{formatPtDateTitle(selectedDate)}</strong>
          </div>

          {isLoadingTimes ? (
            <div className={uiStyles("scheduler-loading")}>
              <SchedulerSlotsSkeleton />
            </div>
          ) : selectedOption === "hourly" ? (
            <div className={uiStyles("scheduler-slot-list")}>
              {resourceTimeSlots.map((slot) => {
                const booking = hourlyBookingByHour.get(slot.value)
                const reservedSlotInfo = reservedTimeDetails[slot.value]
                const isPast = isPastSlotForSelectedDate(slot.value)
                const paidInterval = paidPolicy ? paidReservationInterval(paidPolicy, selectedDateKey, slot.value, paymentTimeZone) : null
                const overlaps = paidInterval && [...resourceBookings, ...reservedIntervals].some(row => Date.parse(row.startTime) < Date.parse(paidInterval.endTime) && Date.parse(row.endTime) > Date.parse(paidInterval.startTime))
                const isBooked = Boolean(booking) || unavailableTimes.includes(slot.value) || !!overlaps
                const isBlocked = isPast || isBooked
                const canDelete = booking ? canDeleteBooking(booking) : false
                const isOwnBooking = booking
                  ? booking.userId === user?.id || isSameUnit(booking, user?.apartment, user?.block)
                  : reservedSlotInfo
                    ? reservedSlotInfo.userId === user?.id ||
                      (String(reservedSlotInfo.userApartment ?? "") === String(user?.apartment ?? "") &&
                        Number(reservedSlotInfo.userBlock) === Number(user?.block))
                  : false
                const reservedOnBehalf = reservedSlotInfo?.bookedOnBehalf?.trim()
                const tooltipContent = booking
                  ? bookingDetailsTooltip(booking)
                  : reservedSlotInfo?.userApartment && reservedSlotInfo?.userBlock
                    ? `Reservado pelo apt. ${reservedSlotInfo.userApartment} bl. ${reservedSlotInfo.userBlock}`
                    : null
                const shouldShowBookingInfo = Boolean(tooltipContent) && (!isOwnBooking || Boolean(booking?.bookedOnBehalf?.trim() || reservedOnBehalf))

                return (
                  <div key={slot.value} className={uiStyles(`scheduler-slot-row ${isBlocked ? "blocked" : ""}`.trim())}>
                    <div className={uiStyles("scheduler-slot-time")}>
                      <Clock3 size={15} />
                      <span>{slot.label}</span>
                    </div>

                    {booking ? (
                      <div className={uiStyles("scheduler-slot-actions")}>
                        <div className={uiStyles("scheduler-occupied-meta")}>
                          {/* <span className={`reservation-status ${isOwnBooking ? "confirmed" : "occupied"}`}>
                            {isOwnBooking ? "Confirmado" : "Ocupado"}
                          </span> */}
                          {shouldShowBookingInfo ? <Tooltip content={bookingDetailsTooltip(booking)} iconText="i" /> : null}
                        </div>
                        {canDelete ? (
                          <UiButton variant="ghost" size="icon-sm"
                            type="button"
                            onClick={() => setBookingToDelete(booking)}
                            className={uiStyles("scheduler-delete-icon-button")}
                            disabled={isDeletingBooking}
                            aria-label="Cancelar reserva"
                          >
                            <Trash2 size={13} />
                          </UiButton>
                        ) : null}
                      </div>
                    ) : isBooked ? (
                      <div className={uiStyles("scheduler-slot-actions")}>
                        <div className={uiStyles("scheduler-occupied-meta")}>
                          {/* <span className={`reservation-status ${isOwnBooking ? "confirmed" : "occupied"}`}>
                            {isOwnBooking ? "Confirmado" : "Ocupado"}
                          </span> */}
                          {shouldShowBookingInfo && tooltipContent ? <Tooltip content={tooltipContent} iconText="i" /> : null}
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isBlocked || !canReserve}
                        onClick={() => {
                          openConfirmBookingModal(slot.value)
                        }}
                        className={uiStyles("scheduler-reserve-button")}
                      >
                        Reservar
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          ) : dailyBooking ? (
            <div className={uiStyles("scheduler-grill-booking")}>
              {(() => {
                const isOwnDailyBooking = dailyBooking.userId === user?.id || isSameUnit(dailyBooking, user?.apartment, user?.block)
                const shouldShowDailyInfo = !isOwnDailyBooking || Boolean(dailyBooking.bookedOnBehalf?.trim())
                return (
              <div className={uiStyles("scheduler-grill-row")}>
                <div>
                  <strong>Reservado - Dia inteiro</strong>
                  <p>
                    Morador: {dailyBooking.userId === user?.id || isSameUnit(dailyBooking, user?.apartment, user?.block)
                      ? user?.name || "Morador"
                      : `Apt ${dailyBooking.userApartment} Bl. ${dailyBooking.userBlock}`}
                  </p>
                  <p>Apt {dailyBooking.userApartment} Bl. {dailyBooking.userBlock}</p>
                  {dailyBooking.needTablesAndChairs ? <a href="#">Mesas e cadeiras solicitadas</a> : null}
                </div>
                <div className={uiStyles("scheduler-occupied-meta")}>
                  {/* <span className={`reservation-status ${isOwnDailyBooking ? "confirmed" : "occupied"}`}>
                    {isOwnDailyBooking ? "Confirmado" : "Ocupado"}
                  </span> */}
                  {shouldShowDailyInfo ? <Tooltip content={bookingDetailsTooltip(dailyBooking)} iconText="i" /> : null}
                </div>
              </div>
                )
              })()}
              <Button variant="secondary" size="sm" disabled={true} className={uiStyles("scheduler-reserve-button")}>
                Reservado
              </Button>
            </div>
          ) : (
            <div className={uiStyles("scheduler-grill-empty")}>
              <p className={uiStyles(isDailyBookingClosedForSelectedDate ? "scheduler-grill-warning" : "")}>
                {isDailyBookingClosedForSelectedDate ? "Já não é mais possível reservar para hoje" : "Disponível para reserva"}
              </p>
              <Button variant="primary" disabled={isDailyBookingClosedForSelectedDate || !canReserve} onClick={() => openConfirmBookingModal(null)}>
                Reservar
              </Button>
              <label className={uiStyles("checkbox-label")}>
                <UiInput
                  type="checkbox"
                  checked={needTablesAndChairs}
                  disabled={isDailyBookingClosedForSelectedDate || !canReserve}
                  onChange={() => {
                    if (isDailyBookingClosedForSelectedDate) return
                    setIsAgreementModalOpen(true)
                  }}
                  className={uiStyles("checkbox-input")}
                />
                <span className={uiStyles("checkbox-text")}>{t("NeedTablesAndChairs")}</span>
              </label>
            </div>
          )}

          {user?.role === "admin" && !paidPolicy ? (
            <div className={uiStyles("admin-booking-field")}>
              <label htmlFor="bookedOnBehalf" className={uiStyles("admin-booking-label")}>
                {t("BookOnBehalf")}
                <Tooltip content={t("BookOnBehalfTooltip")} />
              </label>
              <UiInput
                id="bookedOnBehalf"
                type="text"
                value={bookedOnBehalf}
                onChange={(e) => setBookedOnBehalf(e.target.value)}
                maxLength={25}
                className={uiStyles("admin-booking-input")}
                placeholder={t("BookOnBehalfPlaceholder")}
              />
            </div>
          ) : null}
        </div>

        <aside className={uiStyles("scheduler-side")}>
          <UiCard as="div" className={uiStyles("scheduler-side-card")}>
            <Calendar
              reservedDays={selectedOption === "daily" ? reservedDays : []}
              reservedDayDetails={selectedOption === "daily" ? reservedDayDetails : {}}
              onDateSelect={setSelectedDate}
              resourceType={selectedOption}
              selectedDate={selectedDate}
            />
          </UiCard>
          <UiCard as="div" className={uiStyles("scheduler-side-card scheduler-resource-card")}>
            <h4>{selectedResourceLabel}</h4>
            {paidPolicy && <p className="tw:text-primary">Reserva mediante pagamento · {money(paidPolicy.pricing.amountCents || 0)} por {paidPolicy.type === 'daily' ? 'dia' : `${paidPolicy.pricing.blockMinutes} minutos`}. Escolha uma data e um horário para conferir as condições.</p>}
            {selectedResourceDescription ? <p>{selectedResourceDescription}</p> : null}
          </UiCard>
        </aside>
      </div>

      <section className={uiStyles("scheduler-rules")}>
        <h3>Regras de Uso - {selectedResourceLabel}</h3>
        <ul className={uiStyles("card-content")}>
          {rules.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>

      <Modal isOpen={isAgreementModalOpen} onClose={() => setIsAgreementModalOpen(false)} wide={true} className="tw:flex tw:overflow-hidden tw:p-5 tw:sm:max-w-[800px]">
        <div className={uiStyles("agreement-modal")}>
          <h2 className={uiStyles("agreement-title")}>{t("TablesAndChairsAgreement.Title")}</h2>
          <div className={uiStyles("agreement-body")} tabIndex={0} role="region" aria-label="Conteúdo do termo de responsabilidade">
            <p className={uiStyles("agreement-content")}>
              {t("TablesAndChairsAgreement.Content")
                .replace("[userName]", user?.name || "")
                .replace("[userApartment]", `${user?.apartment || ""} - Bloco ${user?.block || ""}`)}
            </p>

            {(t("TablesAndChairsAgreement.Sections", { returnObjects: true }) as any[]).map((section, index) => (
              <section className={uiStyles("agreement-section")} key={index}>
                <h3 className={uiStyles("agreement-section-title")}>{section.title}</h3>
                <div className={uiStyles("agreement-section-content")}>{section.content}</div>
              </section>
            ))}
          </div>

          <div className={uiStyles("agreement-actions")}>
            <Button
              variant="primary"
              onClick={() => {
                setNeedTablesAndChairs(true)
                setIsAgreementModalOpen(false)
              }}
              className={uiStyles("confirm-button")}
            >
              {t("TablesAndChairsAgreement.Confirm")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setNeedTablesAndChairs(false)
                setIsAgreementModalOpen(false)
              }}
              className={uiStyles("cancel-button")}
            >
              {t("TablesAndChairsAgreement.Cancel")}
            </Button>
          </div>
        </div>
      </Modal>

      <Drawer isOpen={isConfirmBookingPanelOpen} onClose={closeConfirmBookingPanel} closeButton={false}>
        <div className={uiStyles("booking-confirm-panel")}>
          <div className={uiStyles("booking-confirm-panel-header")}>
            <h2>{batchBookingResult ? "Reserva confirmada" : "Confirmar reserva"}</h2>
            <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("booking-confirm-panel-close")} onClick={closeConfirmBookingPanel} aria-label="Fechar">
              <X size={18} />
            </UiButton>
          </div>

          {paidPolicy && pendingBookingData ? (
            <PaidReservationConfirmation key={`${pendingBookingData.resourceId}:${pendingBookingData.startTime}:${pendingBookingData.endTime}`} selection={pendingBookingData} resourceName={selectedResourceLabel} timeZone={paymentTimeZone} document={paymentDocument} onClose={closeConfirmBookingPanel} />
          ) : !batchBookingResult ? (
            <>
              <div className="tw:flex tw:min-h-0 tw:flex-1 tw:flex-col tw:gap-4 tw:overflow-y-auto tw:px-4 tw:py-3">
                <div className={uiStyles("booking-confirm-panel-subtitle")}>
                  {selectedResourceLabel}{" "}
                  {pendingBookingData
                    ? `- ${formatPanelTimeRange(pendingBookingData.startTime, pendingBookingData.endTime)}`
                    : ""}
                </div>

                <div className={uiStyles("booking-confirm-base-card")}>
                  <div>
                    <strong>
                      {pendingBookingData ? formatPanelDateLabel(new Date(pendingBookingData.startTime)) : ""}
                    </strong>
                    <div className={uiStyles("booking-confirm-base-time")}>
                      {pendingBookingData ? formatPanelTimeRange(pendingBookingData.startTime, pendingBookingData.endTime) : ""}
                    </div>
                  </div>
                  <UiBadge variant="outline" className={uiStyles("booking-confirm-chip-available")}>Disponível</UiBadge>
                </div>

                {!paidPolicy && selectedOption === "hourly" && pendingHourlySelection ? (
                  <>
                    <div className={uiStyles("booking-recurring-toggle-row")}>
                      <div className={uiStyles("booking-recurring-toggle-label")}>
                        <RefreshCw size={14} />
                        <div>
                          <strong>Reserva recorrente</strong>
                          <small>Selecione múltiplas datas com o mesmo horário</small>
                        </div>
                      </div>
                      <Switch
                        aria-label="Reserva recorrente"
                        checked={isRecurringEnabled}
                        onChange={(event) => {
                          const nextValue = event.target.checked
                          setIsRecurringEnabled(nextValue)
                          if (!nextValue) {
                            setRecurringSelectedDates([new Date(selectedDate)])
                          } else if (recurringSelectedDates.length === 0) {
                            setRecurringSelectedDates([new Date(selectedDate)])
                          }
                        }}
                      />
                    </div>

                    {isRecurringEnabled ? (
                      <div className={uiStyles("booking-recurring-section")}>
                        <h4>Selecione as datas</h4>
                        <p>Datas com conflito serão ignoradas no momento da confirmação.</p>

                        <div className={uiStyles("booking-recurring-calendar-wrapper")}>
                          <Calendar
                            reservedDays={[]}
                            reservedDayDetails={{}}
                            onDateSelect={() => undefined}
                            selectedDate={selectedDate}
                            resourceType="hourly"
                            allowMultipleSelection={true}
                            selectedDates={recurringDatesSorted}
                            onDateToggle={toggleRecurringDate}
                            allowReservedSelection={true}
                          />
                        </div>

                        <div className={uiStyles("booking-recurring-selected-block")}>
                          <h5>Datas selecionadas ({recurringDatesSorted.length})</h5>
                          <div className={uiStyles("booking-recurring-selected-list")}>
                            {recurringDatesSorted.map((date) => {
                              const dateKey = formatBookingDateKey(date)
                              return (
                                <div key={dateKey} className={uiStyles("booking-recurring-selected-item")}>
                                  <span>
                                    {formatPanelDateLabel(date)} {String(pendingHourlySelection.startHour).padStart(2, "0")}:00-{String(pendingHourlySelection.endHour).padStart(2, "0")}:00h
                                  </span>
                                  <UiButton variant="ghost"
                                    type="button"
                                    onClick={() => removeRecurringDate(dateKey)}
                                    disabled={recurringDatesSorted.length === 1}
                                    aria-label={`Remover data ${dateKey}`}
                                  >
                                    <X size={14} />
                                  </UiButton>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
              <div className={uiStyles("booking-confirm-panel-actions")}>
                <Button
                  variant="primary"
                  fullWidth={true}
                  onClick={handleConfirmBooking}
                  disabled={isCreatingBooking || isCreatingBatchBooking || !canReserve}
                  isLoading={isCreatingBooking || isCreatingBatchBooking}
                >
                  {recurringButtonLabel}
                </Button>
                <Button variant="link" fullWidth={true} onClick={closeConfirmBookingPanel}>
                  Cancelar
                </Button>
              </div>
            </>
          ) : (
            <div className={uiStyles("booking-confirm-result")}>
              <div className={uiStyles("booking-confirm-result-summary")}>
                <h3>{batchBookingResult.summary.created} reservas realizadas!</h3>
                <p>
                  {batchBookingResult.summary.skipped > 0
                    ? `${batchBookingResult.summary.skipped} datas não foram criadas por conflito.`
                    : "Todas as datas foram reservadas com sucesso."}
                </p>
              </div>

              <div className={uiStyles("booking-confirm-result-list")}>
                {batchBookingResult.created.map((item) => (
                  <div key={item.id} className={uiStyles("booking-confirm-result-item success")}>
                    <span>{formatPanelResultDate(item.startTime)}</span>
                    <span>{formatPanelTimeRange(item.startTime, item.endTime)}</span>
                  </div>
                ))}
                {batchBookingResult.skipped.map((item) => (
                  <div key={`${item.startTime}-${item.endTime}`} className={uiStyles("booking-confirm-result-item skipped")}>
                    <div>
                      <span>{formatPanelResultDate(item.startTime)}</span>
                      <small>{item.reason}</small>
                    </div>
                    <span>{formatPanelTimeRange(item.startTime, item.endTime)}</span>
                  </div>
                ))}
              </div>

              <div className={uiStyles("booking-confirm-panel-actions")}>
                <Button variant="primary" fullWidth={true} onClick={closeConfirmBookingPanel}>
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </div>
      </Drawer>

      <Modal isOpen={Boolean(bookingToDelete)} onClose={() => setBookingToDelete(null)}>
        <div className={uiStyles("confirm-booking-modal")}>
          <h2>Cancelar reserva</h2>
          <p>Deseja realmente cancelar esta reserva?</p>
          <div className={uiStyles("confirm-booking-actions")}>
            <Button variant="secondary" onClick={() => setBookingToDelete(null)}>
              Voltar
            </Button>
            <Button variant="danger" onClick={handleDeleteCurrentBooking} disabled={isDeletingBooking}>
              Cancelar reserva
            </Button>
          </div>
        </div>
      </Modal>
    </UiCard>
  )
}

export default BookingSection
