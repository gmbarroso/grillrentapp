import { useEffect, useState } from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { Boxes, CalendarDays, House, IdCard, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react"
import { Button } from "../../components/ui/button"
import DashboardSidebar, { type DashboardSidebarNavItem } from "../../components/DashboardSidebar/DashboardSidebar"
import { styles as uiStyles } from "../../components/DashboardLayout/DashboardLayout.styles"
import { RESIDENT, usePrototype } from "./prototypeStore"
import { BASE_PATH } from "./shared"

const MOBILE_BREAKPOINT = 760

const PAGE_TITLES: [string, string][] = [
  [`${BASE_PATH}/morador/reservas`, "Minhas reservas"],
  [`${BASE_PATH}/morador`, "Início"],
  [`${BASE_PATH}/admin/recursos`, "Recursos"],
  [`${BASE_PATH}/admin/funcionarios`, "Funcionários"],
]

const PRIMARY_NAV: DashboardSidebarNavItem[] = [
  { label: "Início", to: `${BASE_PATH}/morador`, icon: House },
  { label: "Minhas reservas", to: `${BASE_PATH}/morador/reservas`, icon: CalendarDays },
]

const ADMIN_NAV: DashboardSidebarNavItem[] = [
  { label: "Recursos", to: `${BASE_PATH}/admin/recursos`, icon: Boxes },
  { label: "Funcionários", to: `${BASE_PATH}/admin/funcionarios`, icon: IdCard },
]

export function PrototypeDashboardShell() {
  const { viewAs } = usePrototype()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isAdmin = viewAs === "admin"
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileViewport, setIsMobileViewport] = useState(() => window.innerWidth <= MOBILE_BREAKPOINT)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)
    const onChange = () => {
      setIsMobileViewport(media.matches)
      if (!media.matches) setIsMobileOpen(false)
    }
    onChange()
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  const pageTitle = PAGE_TITLES.find(([path]) => pathname.startsWith(path))?.[1] ?? "Painel"
  const toggleSidebar = () => (isMobileViewport ? setIsMobileOpen((open) => !open) : setIsCollapsed((collapsed) => !collapsed))
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())

  return (
    <div className={uiStyles(`dashboard-layout ${isCollapsed ? "sidebar-collapsed" : ""} ${isMobileOpen ? "sidebar-mobile-open" : ""}`.trim())}>
      <DashboardSidebar
        condominiumName="Residencial Jardim das Flores"
        showNameInSidebar
        condominiumSubtitle=""
        organizationLogoUrl={null}
        primaryNav={PRIMARY_NAV}
        adminNav={isAdmin ? ADMIN_NAV : []}
        userName={isAdmin ? "Admin do condomínio" : RESIDENT.name}
        userContext={isAdmin ? "Administração" : "Apt 302 Bl. 1"}
        isCollapsed={isCollapsed}
        isMobileViewport={isMobileViewport}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onLogout={() => navigate(`${BASE_PATH}/morador`)}
      />

      <div className={uiStyles("dashboard-main")}>
        <header className={uiStyles("dashboard-shell-topbar")}>
          <div className={uiStyles("dashboard-shell-topbar-left")}>
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              className={uiStyles("dashboard-shell-sidebar-toggle")}
              onClick={toggleSidebar}
              aria-label={isMobileViewport ? (isMobileOpen ? "Fechar menu" : "Abrir menu") : isCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
            >
              {isMobileViewport ? (isMobileOpen ? <X size={17} /> : <Menu size={17} />) : isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </Button>
            <h1>{pageTitle}</h1>
          </div>
          <div className={uiStyles("dashboard-shell-topbar-meta")}>
            <span>{dateLabel}</span>
            <b>{isAdmin ? "Administrador" : "Residente"}</b>
          </div>
        </header>
        <main className={uiStyles("dashboard-main-content")}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
