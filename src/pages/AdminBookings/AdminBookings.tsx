import { useReservationPaymentsAvailability } from '../../hooks/booking/useReservationPaymentsAvailability'
import { Link } from 'react-router-dom'
import { Card as UiCard } from "../../components/ui/card"
import { Input as UiInput } from "../../components/ui/input"
import { NativeSelect as UiNativeSelect } from "../../components/ui/native-select"
import { Table as UiTable, TableHeader as UiTableHeader, TableRow as UiTableRow, TableHead as UiTableHead, TableBody as UiTableBody, TableCell as UiTableCell } from "../../components/ui/table"
import { Badge as UiBadge } from "../../components/ui/badge"
import { Button as UiButton } from "../../components/ui/button"
import { useEffect, useMemo, useState } from "react"
import { Filter, Search, Trash2 } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"
import { AdminTablePageSkeleton, Button, Modal, PaginationControls, Tooltip } from "../../components"
import { useAdminBookedDates } from "../../hooks/booking/useAdminBookedDates"
import { useDeleteBooking } from "../../hooks/booking/useDeleteBooking"
import type { Booking } from "../../types"
import { formatBookingDate, formatBookingTimeInterval, parseBookingDateTime } from "../../utils/booking-datetime"
import { styles as uiStyles } from "./AdminBookings.styles"

type StatusFilter = "all" | "confirmed"
type ResourceFilter = "all" | "hourly" | "daily"

const AdminBookings = () => {
  const reservationPaymentsAvailable = useReservationPaymentsAvailability()
  const { token } = useAuth()
  const { showToast } = useToast()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [resourceFilter, setResourceFilter] = useState<ResourceFilter>("all")
  const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null)

  const { bookings, total, page, lastPage, limit, setPage, setLimit, setQuery, isLoading, refreshBookedDates } = useAdminBookedDates({
    initialLimit: 10,
  })
  const { deleteBooking, isLoading: isDeleting } = useDeleteBooking(token ?? "")

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setQuery(search)
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [search, setQuery])

  const filteredBookings = useMemo(() => {
    return [...bookings]
      .sort((a, b) => parseBookingDateTime(a.startTime).getTime() - parseBookingDateTime(b.startTime).getTime())
      .filter((booking) => {
        const status = "confirmed"
        if (statusFilter !== "all" && status !== statusFilter) return false

        if (resourceFilter !== "all" && booking.resourceType !== resourceFilter) return false

        return true
      })
  }, [bookings, statusFilter, resourceFilter])

  const handleDeleteBooking = async () => {
    if (!deletingBooking) return

    const result = await deleteBooking(deletingBooking.id)
    if (result.success) {
      await refreshBookedDates()
      showToast("Reserva removida com sucesso.", "success")
    } else {
      showToast("Erro ao remover reserva.", "error")
    }

    setDeletingBooking(null)
  }

  if (isLoading) return <AdminTablePageSkeleton />

  return (
    <div className={uiStyles("admin-bookings-page")}>
      {reservationPaymentsAvailable && <Link to="/reservation-payments" className="tw:block tw:p-3 tw:text-primary">Acompanhar pagamentos e devoluções de reservas →</Link>}
      <header className={uiStyles("admin-page-heading")}>
        <h2>Todas as Reservas</h2>
        <p>Visualize e gerencie todas as reservas do condomínio</p>
      </header>

      <UiCard as="section" className={uiStyles("admin-filter-card")}>
        <label className={uiStyles("admin-search-input")}>
          <Search size={15} />
          <UiInput
            type="text"
            placeholder="Buscar por nome, apartamento..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <div className={uiStyles("admin-filter-row")}>
          <label className={uiStyles("admin-select-wrap")}>
            <Filter size={14} />
            <UiNativeSelect value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}>
              <option value="all">Todos Status</option>
              <option value="confirmed">Confirmado</option>
            </UiNativeSelect>
          </label>

          <label className={uiStyles("admin-select-wrap")}>
            <UiNativeSelect value={resourceFilter} onChange={(event) => setResourceFilter(event.target.value as ResourceFilter)}>
              <option value="all">Todos Recursos</option>
              <option value="hourly">Por hora</option>
              <option value="daily">Dia inteiro</option>
            </UiNativeSelect>
          </label>
        </div>
      </UiCard>

      <UiCard as="section" className={uiStyles("admin-table-card")}>
        <header>
          <h3>{total} reservas encontradas</h3>
        </header>

        <div className={uiStyles("admin-table-scroll")}>
          <UiTable>
            <UiTableHeader>
              <UiTableRow>
                <UiTableHead>Recurso</UiTableHead>
                <UiTableHead>Data</UiTableHead>
                <UiTableHead>Horario</UiTableHead>
                <UiTableHead>Morador</UiTableHead>
                <UiTableHead>Apt.</UiTableHead>
                <UiTableHead>Status</UiTableHead>
                <UiTableHead className={uiStyles("admin-bookings-actions-column")}>Ações</UiTableHead>
              </UiTableRow>
            </UiTableHeader>
            <UiTableBody>
              {filteredBookings.length === 0 ? (
                <UiTableRow>
                  <UiTableCell colSpan={7} className={uiStyles("admin-bookings-empty-row")}>
                    Nenhuma reserva encontrada para os filtros aplicados nesta página.
                  </UiTableCell>
                </UiTableRow>
              ) : null}
              {filteredBookings.map((booking) => {
                return (
                  <UiTableRow key={booking.id}>
                    <UiTableCell>
                      <span className={uiStyles(`resource-dot ${booking.resourceType}`)}></span>
                      {booking.resourceName?.trim() || (booking.resourceType === "hourly" ? "Por hora" : "Dia inteiro")}
                    </UiTableCell>
                    <UiTableCell>{formatBookingDate(booking.startTime, "pt-BR")}</UiTableCell>
                    <UiTableCell>
                      {booking.resourceType === "daily"
                        ? "Dia inteiro"
                        : formatBookingTimeInterval(booking.startTime, booking.endTime).replace("h", "").replace(" - ", " - ")}
                    </UiTableCell>
                    <UiTableCell>{`Apt ${booking.userApartment} Bl. ${booking.userBlock}`}</UiTableCell>
                    <UiTableCell>{`${booking.userApartment} Bl. ${booking.userBlock}`}</UiTableCell>
                    <UiTableCell>
                      <UiBadge variant="outline" className={uiStyles("status-pill confirmed")}>Confirmado</UiBadge>
                      {booking.bookedOnBehalf?.trim() ? (
                        <span className={uiStyles("status-tooltip-wrap")}>
                          <Tooltip content={`Reservado para o apartamento ${booking.bookedOnBehalf}`} iconText="!" />
                        </span>
                      ) : null}
                    </UiTableCell>
                    <UiTableCell className={uiStyles("admin-bookings-actions-column")}>
                      <UiButton variant="ghost" size="icon-sm" type="button" className={uiStyles("table-icon-button")} onClick={() => booking.requiresPaymentManagement ? window.location.assign('/reservation-payments') : setDeletingBooking(booking)} aria-label="Excluir reserva">
                        <Trash2 size={14} />
                      </UiButton>
                    </UiTableCell>
                  </UiTableRow>
                )
              })}
            </UiTableBody>
          </UiTable>
        </div>
      </UiCard>

      {total > 0 ? (
        <PaginationControls
          compact
          currentPage={page}
          lastPage={lastPage}
          currentLimit={limit}
          onChangePage={setPage}
          onChangeLimit={setLimit}
          pageSizeOptions={[10, 20, 50]}
          className={uiStyles("admin-bookings-pagination pagination-separated")}
        />
      ) : null}

      <Modal isOpen={Boolean(deletingBooking)} onClose={() => setDeletingBooking(null)}>
        <h2>Cancelar reserva</h2>
        <p>Deseja realmente cancelar esta reserva?</p>
        <div className={uiStyles("admin-modal-actions")}>
          <Button variant="danger" onClick={handleDeleteBooking} disabled={isDeleting}>
            Cancelar reserva
          </Button>
          <Button variant="secondary" onClick={() => setDeletingBooking(null)}>
            Voltar
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default AdminBookings
