import { Button as UiButton } from "../ui/button"
import { Link, useLocation } from "react-router-dom"
import { LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useTheme } from "../../context/ThemeContext"
import BrandMark from "../Brand/BrandMark"
import SidebarUnreadTag from "../SidebarUnreadTag/SidebarUnreadTag"
import { styles as uiStyles } from "./DashboardSidebar.styles"

export interface DashboardSidebarNavItem {
  label: string
  to: string
  icon: LucideIcon
  hasNew?: boolean
  unreadCount?: number
}

interface DashboardSidebarProps {
  showNameInSidebar?: boolean
  condominiumName: string
  condominiumSubtitle: string
  organizationLogoUrl?: string | null
  primaryNav: DashboardSidebarNavItem[]
  adminNav: DashboardSidebarNavItem[]
  userName: string
  userContext: string
  isCollapsed: boolean
  isMobileViewport: boolean
  isMobileOpen: boolean
  onCloseMobile: () => void
  onLogout: () => void
}

export default function DashboardSidebar({
  showNameInSidebar = true,
  condominiumName,
  condominiumSubtitle,
  organizationLogoUrl,
  primaryNav,
  adminNav,
  userName,
  userContext,
  isCollapsed,
  isMobileViewport,
  isMobileOpen,
  onCloseMobile,
  onLogout,
}: DashboardSidebarProps) {
  const location = useLocation()
  const { themeMode, setThemeMode } = useTheme()
  const isHiddenOnMobile = isMobileViewport && !isMobileOpen
  const hasCondominiumName = showNameInSidebar && condominiumName.trim().length > 0
  const hasCondominiumSubtitle = condominiumSubtitle.trim().length > 0
  const showCondominiumText = hasCondominiumName || hasCondominiumSubtitle

  const themeOptions = [
    { mode: "light" as const, label: "Tema claro", icon: Sun },
    { mode: "dark" as const, label: "Tema escuro", icon: Moon },
    { mode: "system" as const, label: "Tema automático", icon: Monitor },
  ]

  return (
    <>
      {isMobileViewport && isMobileOpen && (
        <button
          type="button"
          className={uiStyles("dashboard-sidebar-overlay")}
          aria-label="Fechar menu lateral"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={uiStyles(`dashboard-sidebar ${isCollapsed && !isMobileViewport ? "collapsed" : ""} ${isMobileOpen ? "mobile-open" : ""}`.trim())}
        aria-hidden={isHiddenOnMobile}
      >
        <div className={`dashboard-condominium ${!showCondominiumText ? "no-name" : ""}`.trim()}>
          {organizationLogoUrl ? (
            <div className="dashboard-org-logo" aria-hidden="true">
              <img src={organizationLogoUrl} alt="" />
            </div>
          ) : (
            <BrandMark compact showTagline={false} />
          )}
          {showCondominiumText && (
            <div className="dashboard-condominium-text">
              {hasCondominiumName && <h2>{condominiumName}</h2>}
              {hasCondominiumSubtitle && <p>{condominiumSubtitle}</p>}
            </div>
          )}
        </div>

        <div className="dashboard-sidebar-scroll">
          <div className="dashboard-nav-group">
            <h3>Menu Principal</h3>
            {primaryNav.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.to
              return (
                <Link
                  key={`primary-${item.to}-${item.label}`}
                  to={item.to}
                  className={`dashboard-nav-item ${isActive ? "active" : ""}`.trim()}
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    if (isMobileViewport) onCloseMobile()
                  }}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  <SidebarUnreadTag
                    unreadCount={item.unreadCount || 0}
                    showDot={Boolean(item.hasNew)}
                    ariaLabel={`Itens não lidos em ${item.label}`}
                  />
                </Link>
              )
            })}
          </div>
        </div>

        <div className="dashboard-sidebar-bottom">
          {adminNav.length > 0 && (
            <div className="dashboard-nav-group dashboard-bottom-admin">
              <h3>Administração</h3>
              {adminNav.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.to
                return (
                  <Link
                    key={`admin-${item.to}-${item.label}`}
                    to={item.to}
                    className={`dashboard-nav-item ${isActive ? "active" : ""}`.trim()}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => {
                      if (isMobileViewport) onCloseMobile()
                    }}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                    <SidebarUnreadTag
                      unreadCount={item.unreadCount || 0}
                      showDot={Boolean(item.hasNew)}
                      ariaLabel={`Itens não lidos em ${item.label}`}
                    />
                  </Link>
                )
              })}
            </div>
          )}

          <div className="dashboard-theme-panel" data-tour-target="theme-panel">
            <div className="dashboard-theme-options" role="group" aria-label="Seleção de tema">
              {themeOptions.map((option) => {
                const Icon = option.icon
                const isActive = themeMode === option.mode
                return (
                  <UiButton variant="ghost"
                    key={option.mode}
                    type="button"
                    title={option.label}
                    aria-label={option.label}
                    className={`dashboard-theme-option ${isActive ? "active" : ""}`.trim()}
                    onClick={() => setThemeMode(option.mode)}
                  >
                    <Icon size={15} />
                  </UiButton>
                )
              })}
            </div>
          </div>

          <div className="dashboard-user-box">
            <div className="dashboard-user-identification">
              <span className="dashboard-user-avatar" aria-hidden="true">
                <UserRound size={15} />
              </span>
              <div>
                <strong>{userName}</strong>
                <p>{userContext}</p>
              </div>
            </div>
            <UiButton variant="ghost" type="button" onClick={onLogout} aria-label="Sair">
              <LogOut size={16} />
            </UiButton>
          </div>
        </div>
      </aside>
    </>
  )
}
