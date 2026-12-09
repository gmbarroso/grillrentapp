import { NavLink, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { RotateCcw } from "lucide-react"
import { Button } from "../../components/ui/button"
import { PrototypeProvider, usePrototype } from "./prototypeStore"
import { BASE_PATH } from "./shared"
import { ResidentHome } from "./resident/ResidentHome"
import { NewBooking } from "./resident/NewBooking"
import { MyBookings } from "./resident/MyBookings"
import { BookingDetail } from "./resident/BookingDetail"
import { AdminResourcesPrototype } from "./admin/AdminResourcesPrototype"
import { AdminStaff } from "./admin/AdminStaff"
import { DoormanToday } from "./doorman/DoormanToday"
import { DoormanGuestList } from "./doorman/DoormanGuestList"

const ROLES = [
  { to: `${BASE_PATH}/morador`, label: "Morador" },
  { to: `${BASE_PATH}/admin`, label: "Admin" },
  { to: `${BASE_PATH}/porteiro`, label: "Porteiro" },
]

const SECTION_LINKS: Record<string, { to: string; label: string; end?: boolean }[]> = {
  morador: [
    { to: `${BASE_PATH}/morador`, label: "Início", end: true },
    { to: `${BASE_PATH}/morador/reservar`, label: "Reservar" },
    { to: `${BASE_PATH}/morador/reservas`, label: "Minhas reservas" },
  ],
  admin: [
    { to: `${BASE_PATH}/admin/recursos`, label: "Recursos" },
    { to: `${BASE_PATH}/admin/funcionarios`, label: "Funcionários" },
  ],
}

const pillClass = ({ isActive }: { isActive: boolean }) =>
  `tw:flex tw:h-8 tw:items-center tw:rounded-md tw:px-3 tw:text-sm tw:font-medium tw:no-underline ${isActive ? "tw:bg-background tw:text-foreground tw:shadow-xs" : "tw:text-muted-foreground tw:hover:text-foreground"}`

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `tw:flex tw:h-11 tw:items-center tw:border-b-2 tw:px-1 tw:text-sm tw:font-medium tw:no-underline ${isActive ? "tw:border-primary tw:text-foreground" : "tw:border-transparent tw:text-muted-foreground tw:hover:text-foreground"}`

function PrototypeLayout() {
  const { reset } = usePrototype()
  const { pathname } = useLocation()
  const section = pathname.slice(BASE_PATH.length + 1).split("/")[0]
  const links = SECTION_LINKS[section]

  return (
    <div className="tw:flex tw:min-h-dvh tw:flex-col tw:bg-background tw:text-foreground">
      <header className="tw:border-b tw:border-border tw:bg-card">
        <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-3xl tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-3">
          <p className="tw:text-xs tw:text-muted-foreground">
            <span className="tw:font-semibold tw:text-foreground">Protótipo</span> · dados de exemplo, sem login, só em desenvolvimento
          </p>
          <div className="tw:flex tw:items-center tw:gap-2">
            <nav aria-label="Escolha o papel" className="tw:flex tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1">
              {ROLES.map((role) => (
                <NavLink key={role.to} to={role.to} className={pillClass}>
                  {role.label}
                </NavLink>
              ))}
            </nav>
            <Button type="button" variant="ghost" size="icon" onClick={reset} aria-label="Recomeçar o protótipo com os dados de exemplo">
              <RotateCcw aria-hidden="true" />
            </Button>
          </div>
        </div>
        {links && (
          <nav aria-label="Seções" className="tw:mx-auto tw:flex tw:w-full tw:max-w-3xl tw:gap-6 tw:overflow-x-auto tw:px-4">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={tabClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className="tw:mx-auto tw:w-full tw:max-w-3xl tw:px-4 tw:py-6">
        <Outlet />
      </main>
    </div>
  )
}

export default function GuestListPrototype() {
  return (
    <PrototypeProvider>
      <Routes>
        <Route element={<PrototypeLayout />}>
          <Route index element={<Navigate to={`${BASE_PATH}/morador`} replace />} />
          <Route path="morador" element={<ResidentHome />} />
          <Route path="morador/reservar" element={<NewBooking />} />
          <Route path="morador/reservas" element={<MyBookings />} />
          <Route path="morador/reservas/:bookingId" element={<BookingDetail />} />
          <Route path="admin" element={<Navigate to={`${BASE_PATH}/admin/recursos`} replace />} />
          <Route path="admin/recursos" element={<AdminResourcesPrototype />} />
          <Route path="admin/funcionarios" element={<AdminStaff />} />
          <Route path="porteiro" element={<DoormanToday />} />
          <Route path="porteiro/reservas/:bookingId" element={<DoormanGuestList />} />
          <Route path="*" element={<Navigate to={`${BASE_PATH}/morador`} replace />} />
        </Route>
      </Routes>
    </PrototypeProvider>
  )
}
