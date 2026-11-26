import { useReservationPaymentsAvailability } from '../../hooks/booking/useReservationPaymentsAvailability'
import { TrialNotice } from "../../pages/Home/TrialNotice"
import { Button as UiButton } from "../ui/button"
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { Outlet, useLocation } from "react-router-dom"
import {
  Boxes,
  Bell,
  CalendarDays,
  CircleUserRound,
  Cog,
  House,
  Inbox,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Users,
  X,
} from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { useNoticeUnreadState } from "../../hooks/notice/useNoticeReadTracking"
import { useMessageUnreadState } from "../../hooks/message/useMessageUnreadState"
import { useOrganizationSettings } from "../../hooks/organization/useOrganizationSettings"
import DashboardSidebar, { type DashboardSidebarNavItem } from "../DashboardSidebar/DashboardSidebar"
import { styles as uiStyles } from "./DashboardLayout.styles"

interface DashboardLayoutProps {
  children?: ReactNode
}

const SIDEBAR_COLLAPSED_KEY = "dashboard-sidebar-collapsed"
const MOBILE_BREAKPOINT = 760

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const { hasUnread } = useNoticeUnreadState()
  const { organization } = useOrganizationSettings()
  const paymentsAvailable = useReservationPaymentsAvailability()
  const isAdmin = user?.role === "admin"
  const { hasUnread: hasUnreadMessages } = useMessageUnreadState(isAdmin)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true"
  })
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false
    return window.innerWidth <= MOBILE_BREAKPOINT
  })
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  const onLogout = useCallback(async () => {
    await logout()
  }, [logout])

  const pageTitle = useMemo(() => {
    const labels: Record<string, string> = {
      "/dashboard": "Início",
      "/admin/plans": "Meu plano",
      "/admin/reservation-payments": "Stripe Connect",
      "/admin/settings/stripe-connect": "Stripe Connect",
      "/mybookeddates": "Minhas reservas",
      "/reservation-payments": "Reservas e pagamentos",
      "/reservation-payments/return": "Confirmando pagamento",
      "/notices": "Avisos",
      "/profile": "Perfil",
      "/change-password": "Alterar senha",
      "/contact": "Contato",
      "/admin/bookeddates": "Gerenciar Reservas",
      "/admin/residents": "Gerenciar Moradores",
      "/admin/resources": "Recursos",
      "/admin/notices": "Gerenciar Avisos",
      "/admin/messages": "Mensagens",
      "/admin/settings": "Configurações",
      "/admin/settings/identity": "Identidade do Condomínio",
      "/admin/settings/whatsapp": "Integração WhatsApp",
      "/admin/settings/contact-email": "Entrega de E-mail de Contato",
    }

    return labels[location.pathname] ?? "Painel"
  }, [location.pathname])

  const topbarDateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    [],
  )

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`)
    const onChange = () => {
      setIsMobileViewport(media.matches)
      if (!media.matches) {
        setIsMobileSidebarOpen(false)
      }
    }

    onChange()
    media.addEventListener("change", onChange)
    return () => {
      media.removeEventListener("change", onChange)
    }
  }, [])

  useEffect(() => {
    if (!isMobileViewport) return
    setIsMobileSidebarOpen(false)
  }, [location.pathname, isMobileViewport])

  useEffect(() => {
    if (!isMobileViewport) return
    document.body.style.overflow = isMobileSidebarOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [isMobileSidebarOpen, isMobileViewport])

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isSidebarCollapsed))
  }, [isSidebarCollapsed])

  const toggleSidebar = useCallback(() => {
    if (isMobileViewport) {
      setIsMobileSidebarOpen((prev) => !prev)
      return
    }
    setIsSidebarCollapsed((prev) => !prev)
  }, [isMobileViewport])

  const primaryNav: DashboardSidebarNavItem[] = [
    { label: "Início", to: "/dashboard", icon: House },
    { label: "Minhas reservas", to: "/mybookeddates", icon: CalendarDays },
    ...(paymentsAvailable ? [{ label: isAdmin ? "Reservas e recebimentos" : "Histórico de pagamentos", to: "/reservation-payments", icon: CalendarDays }] : []),
    { label: "Avisos", to: "/notices", icon: Bell, hasNew: hasUnread },
    { label: "Perfil", to: "/profile", icon: CircleUserRound },
    { label: "Contato", to: "/contact", icon: Phone },
  ]

  const adminNav: DashboardSidebarNavItem[] = [
    { label: "Reservas", to: "/admin/bookeddates", icon: CalendarDays },
    { label: "Moradores", to: "/admin/residents", icon: Users },
    { label: "Recursos", to: "/admin/resources", icon: Boxes },
    { label: "Avisos", to: "/admin/notices", icon: MessageSquare },
    { label: "Mensagens", to: "/admin/messages", icon: Inbox, hasNew: hasUnreadMessages },
    { label: "Configurações", to: "/admin/settings", icon: Cog },
  ]

  return (
    <div
      className={uiStyles(`dashboard-layout ${isSidebarCollapsed ? "sidebar-collapsed" : ""} ${isMobileSidebarOpen ? "sidebar-mobile-open" : ""}`.trim())}
    >
      <DashboardSidebar
        condominiumName={organization?.name || ""}
        showNameInSidebar={organization?.showNameInSidebar ?? true}
        condominiumSubtitle=""
        organizationLogoUrl={organization?.logoUrl || null}
        primaryNav={primaryNav}
        adminNav={isAdmin ? adminNav : []}
        userName={user?.name || "Morador"}
        userContext={`Apt ${user?.apartment || "--"} Bl. ${user?.block || "--"}`}
        isCollapsed={isSidebarCollapsed}
        isMobileViewport={isMobileViewport}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onLogout={onLogout}
      />

      <div className={uiStyles("dashboard-main")}>
        <header className={uiStyles("dashboard-shell-topbar")}>
          <div className={uiStyles("dashboard-shell-topbar-left")}>
            <UiButton variant="ghost" size="icon-sm"
              type="button"
              className={uiStyles("dashboard-shell-sidebar-toggle")}
              data-tour-target="sidebar-toggle"
              onClick={toggleSidebar}
              aria-label={
                isMobileViewport
                  ? isMobileSidebarOpen
                    ? "Fechar menu"
                    : "Abrir menu"
                  : isSidebarCollapsed
                    ? "Expandir barra lateral"
                    : "Recolher barra lateral"
              }
            >
              {isMobileViewport ? (
                isMobileSidebarOpen ? <X size={17} /> : <Menu size={17} />
              ) : isSidebarCollapsed ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </UiButton>
            <h1>{pageTitle}</h1>
          </div>

          <div className={uiStyles("dashboard-shell-topbar-meta")}>
            <span>{topbarDateLabel}</span>
            <b>{user?.role === "admin" ? "Administrador" : "Residente"}</b>
          </div>
        </header>

        <main className={uiStyles("dashboard-main-content")}><TrialNotice />{children ?? <Outlet />}</main>
      </div>
    </div>
  )
}
