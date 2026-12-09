import { Navigate, Outlet, Route, Routes } from "react-router-dom"
import { PrototypeProvider } from "./prototypeStore"
import { BASE_PATH } from "./shared"
import { PrototypeDashboardShell } from "./PrototypeDashboardShell"
import { RoleSwitcher } from "./RoleSwitcher"
import { ResidentHome } from "./resident/ResidentHome"
import { MyBookings } from "./resident/MyBookings"
import { BookingDetail } from "./resident/BookingDetail"
import { AdminResourcesPrototype } from "./admin/AdminResourcesPrototype"
import { AdminStaff } from "./admin/AdminStaff"
import { DoormanToday } from "./doorman/DoormanToday"
import { DoormanGuestList } from "./doorman/DoormanGuestList"

function DoormanShell() {
  return (
    <div className="shadcn-pilot tw:min-h-dvh tw:bg-background tw:text-foreground">
      <header className="tw:border-b tw:border-border tw:bg-card">
        <div className="tw:mx-auto tw:flex tw:max-w-lg tw:items-center tw:justify-between tw:px-4 tw:py-3">
          <p className="tw:text-sm tw:font-semibold">Residencial Jardim das Flores</p>
          <p className="tw:text-sm tw:text-muted-foreground">Portaria</p>
        </div>
      </header>
      <main className="tw:mx-auto tw:max-w-lg tw:px-4 tw:pt-6 tw:pb-24">
        <Outlet />
      </main>
    </div>
  )
}

export default function GuestListPrototype() {
  return (
    <PrototypeProvider>
      <Routes>
        <Route element={<PrototypeDashboardShell />}>
          <Route path="morador" element={<ResidentHome />} />
          <Route path="morador/reservas" element={<MyBookings />} />
          <Route path="morador/reservas/:bookingId" element={<BookingDetail />} />
          <Route path="admin/recursos" element={<AdminResourcesPrototype />} />
          <Route path="admin/funcionarios" element={<AdminStaff />} />
        </Route>
        <Route element={<DoormanShell />}>
          <Route path="porteiro" element={<DoormanToday />} />
          <Route path="porteiro/reservas/:bookingId" element={<DoormanGuestList />} />
        </Route>
        <Route path="morador/reservar" element={<Navigate to={`${BASE_PATH}/morador/reservas`} replace />} />
        <Route path="admin" element={<Navigate to={`${BASE_PATH}/admin/recursos`} replace />} />
        <Route path="*" element={<Navigate to={`${BASE_PATH}/morador`} replace />} />
      </Routes>
      <RoleSwitcher />
    </PrototypeProvider>
  )
}
