"use client"

import { Button as UiButton } from "../ui/button"

import type React from "react"
import { useTranslation } from "react-i18next"
import { useState, useEffect, useMemo, useCallback } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ReservedSlotInfo } from "../../hooks/booking/useReservedTimes"
import { styles as uiStyles } from "./CustomCalendar.styles"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"

interface CustomCalendarProps {
  reservedDays?: string[]
  reservedDayDetails?: Record<string, ReservedSlotInfo>
  onDateSelect: (date: Date) => void
  minDate?: Date
  maxDate?: Date
  resourceType?: "daily" | "hourly"
  selectedDate?: Date | null
  allowMultipleSelection?: boolean
  selectedDates?: Date[]
  onDateToggle?: (date: Date) => void
  allowReservedSelection?: boolean
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({
  reservedDays = [],
  reservedDayDetails = {},
  onDateSelect,
  minDate = new Date(),
  maxDate,
  resourceType = "daily",
  selectedDate = null,
  allowMultipleSelection = false,
  selectedDates = [],
  onDateToggle,
  allowReservedSelection = false,
}) => {
  const { t } = useTranslation()

  const [openReservedDay, setOpenReservedDay] = useState<string | null>(null)
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [internalSelectedDate, setInternalSelectedDate] = useState<Date | null>(selectedDate)

  useEffect(() => {
    setInternalSelectedDate(selectedDate)

    if (selectedDate) {
      setCurrentMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1))
    }
  }, [selectedDate])

  /*
  useEffect(() => {
    if (selectedDate) {
      const selectedMonth = selectedDate.getMonth()
      const selectedYear = selectedDate.getFullYear()
      const currentViewMonth = currentMonth.getMonth()
      const currentViewYear = currentMonth.getFullYear()

      // Only update if the initial selected date is in a different month
      // This allows users to navigate away from the selected date's month
      if (selectedMonth !== currentViewMonth || selectedYear !== currentViewYear) {
        // Only update on initial selection, not during navigation
        if (internalSelectedDate === null) {
          setCurrentMonth(new Date(selectedYear, selectedMonth, 1))
        }
      }
    }
  }, [selectedDate, currentMonth, internalSelectedDate])
  */

  function formatDateString(date: Date): string {
    return date.toISOString().split("T")[0]
  }

  // Memoize the reservedDaysSet to prevent unnecessary recalculations
  const reservedDaysSet = useMemo(() => new Set(reservedDays), [reservedDays])
  const selectedDateSet = useMemo(
    () =>
      new Set(
        selectedDates.map((date) =>
          formatDateString(new Date(date.getFullYear(), date.getMonth(), date.getDate())),
        ),
      ),
    [selectedDates],
  )

  const reservedDayTooltip = useCallback((dateKey: string) => {
    const info = reservedDayDetails[dateKey]
    if (!info?.userApartment || info.userBlock === undefined || info.userBlock === null) return ""

    const parts = [`Reservado pelo apt. ${info.userApartment} bl. ${info.userBlock}`]
    if (info.bookedOnBehalf?.trim()) {
      parts.push(`Reserva em nome de ${info.bookedOnBehalf}`)
    }
    return parts.join(" • ")
  }, [reservedDayDetails])

  const defaultMaxDate = new Date()
  defaultMaxDate.setMonth(defaultMaxDate.getMonth() + 3)
  const effectiveMaxDate = maxDate || defaultMaxDate

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay()
  }

  // Memoize the isDateReserved function
  const isDateReserved = useCallback(
    (date: Date): boolean => {
      return reservedDaysSet.has(formatDateString(date))
    },
    [reservedDaysSet],
  )

  // Memoize the isDateOutOfRange function
  const isDateOutOfRange = useCallback(
    (date: Date): boolean => {
      const dateWithoutTime = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const minWithoutTime = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())
      const maxWithoutTime = new Date(
        effectiveMaxDate.getFullYear(),
        effectiveMaxDate.getMonth(),
        effectiveMaxDate.getDate(),
      )

      return dateWithoutTime < minWithoutTime || dateWithoutTime > maxWithoutTime
    },
    [minDate, effectiveMaxDate],
  )

  // Memoize the isDateSelected function
  const isDateSelected = useCallback(
    (date: Date): boolean => {
      if (allowMultipleSelection) {
        return selectedDateSet.has(formatDateString(date))
      }

      if (!internalSelectedDate) return false

      return (
        date.getDate() === internalSelectedDate.getDate() &&
        date.getMonth() === internalSelectedDate.getMonth() &&
        date.getFullYear() === internalSelectedDate.getFullYear()
      )
    },
    [allowMultipleSelection, internalSelectedDate, selectedDateSet],
  )

  const handleDateClick = (date: Date) => {
    const isReserved = isDateReserved(date)
    if ((isReserved && !allowReservedSelection) || isDateOutOfRange(date)) {
      return
    }

    if (allowMultipleSelection && onDateToggle) {
      onDateToggle(date)
      setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1))
      return
    }

    setInternalSelectedDate(date)
    // Keep the view on the month of the selected date
    setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    onDateSelect(date)
  }

  const goToPreviousMonth = () => {
    setCurrentMonth((prevMonth) => {
      const newMonth = new Date(prevMonth)
      newMonth.setMonth(newMonth.getMonth() - 1)

      // Only prevent going before the current month
      const currentDate = new Date()
      const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
      if (newMonth < currentMonthStart) {
        return prevMonth
      }

      return newMonth
    })
  }

  const goToNextMonth = () => {
    setCurrentMonth((prevMonth) => {
      const newMonth = new Date(prevMonth)
      newMonth.setMonth(newMonth.getMonth() + 1)

      // Only prevent going beyond the maximum allowed date (3 months from now)
      const maxMonthStart = new Date(effectiveMaxDate.getFullYear(), effectiveMaxDate.getMonth() + 1, 1)
      if (newMonth >= maxMonthStart) {
        return prevMonth
      }

      return newMonth
    })
  }

  const formatMonthName = (date: Date): string => {
    return date.toLocaleString("pt-BR", { month: "long", year: "numeric" })
  }

  const renderCalendarDays = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const daysInMonth = getDaysInMonth(year, month)
    const firstDayOfMonth = getFirstDayOfMonth(year, month)

    const days = []

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className={uiStyles("calendar-day empty")}></div>)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)
      const dateString = formatDateString(date)
      const isOutOfRange = isDateOutOfRange(date)
      // Only mark as reserved if it's within the allowed date range
      const isReserved = !isOutOfRange && isDateReserved(date)
      const isSelected = isDateSelected(date)
      const dayTooltip = isReserved ? reservedDayTooltip(dateString) : ""

      const className = `calendar-day ${isReserved ? "reserved" : ""} ${isOutOfRange ? "out-of-range" : ""} ${isSelected ? "selected" : ""}`

      const dayButton = (
        <button
          key={day}
          type="button"
          className={uiStyles(className, "tw:w-full tw:p-0 tw:text-base tw:font-normal tw:focus-visible:outline-2 tw:focus-visible:outline-ring")}
          disabled={isOutOfRange}
          onClick={(event) => {
            if (dayTooltip && !allowReservedSelection) {
              event.preventDefault()
              setOpenReservedDay(dateString)
              return
            }
            handleDateClick(date)
          }}
          data-reserved-tooltip={dayTooltip || undefined}
          aria-label={`${date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}${dayTooltip ? `. ${dayTooltip}` : ""}`}
        >
          {day}
          {isReserved && dayTooltip ? <span className={uiStyles("calendar-reserved-dot")} aria-hidden="true" /> : null}
        </button>
      )

      days.push(dayTooltip ? (
        <Tooltip key={day} open={openReservedDay === dateString} onOpenChange={(open) => setOpenReservedDay((current) => open ? dateString : current === dateString ? null : current)}>
          <TooltipTrigger asChild>{dayButton}</TooltipTrigger>
          <TooltipContent side="top" align="center" className="tw:text-left tw:text-sm tw:leading-relaxed tw:shadow-lg">
            {dayTooltip}
          </TooltipContent>
        </Tooltip>
      ) : dayButton)

    }

    return days
  }

  return (
    <TooltipProvider>
      <div className={uiStyles("custom-calendar")}>
        <div className={uiStyles("calendar-header")}>
          <UiButton variant="ghost" size="icon-sm" className={uiStyles("month-nav-button")} onClick={goToPreviousMonth} aria-label="Mês anterior">
            <ChevronLeft size={20} />
          </UiButton>
          <div className={uiStyles("current-month")}>{formatMonthName(currentMonth)}</div>
          <UiButton variant="ghost" size="icon-sm" className={uiStyles("month-nav-button")} onClick={goToNextMonth} aria-label="Próximo mês">
            <ChevronRight size={20} />
          </UiButton>
        </div>

        <div className={uiStyles("calendar-weekdays")}>
          <div className={uiStyles("weekday")}>Dom</div>
          <div className={uiStyles("weekday")}>Seg</div>
          <div className={uiStyles("weekday")}>Ter</div>
          <div className={uiStyles("weekday")}>Qua</div>
          <div className={uiStyles("weekday")}>Qui</div>
          <div className={uiStyles("weekday")}>Sex</div>
          <div className={uiStyles("weekday")}>Sáb</div>
        </div>

        <div className={uiStyles("calendar-grid")}>{renderCalendarDays()}</div>

        {resourceType === "daily" && (
          <div className={uiStyles("calendar-legend")}>
            <div className={uiStyles("legend-item")}>
              <div className={uiStyles("legend-color available")}></div>
              <span>{t("TimeSlot.Available")}</span>
            </div>
            <div className={uiStyles("legend-item")}>
              <div className={uiStyles("legend-color reserved")}></div>
              <span>{t("TimeSlot.Booked")}</span>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}

export default CustomCalendar
