import type { ReactNode } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { LogOut, ShieldCheck } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { LoadingSpinner } from "../../components"
import { Button } from "../../components/ui/button"
import PortariaLogin from "./PortariaLogin"

function PortariaShell({ children, userName, onLogout }: { children: ReactNode; userName?: string; onLogout?: () => void }) {
  return (
    <div className="tw:flex tw:min-h-dvh tw:flex-col tw:bg-background">
      <header className="tw:sticky tw:top-0 tw:z-20 tw:border-b tw:border-border tw:bg-background/95 tw:backdrop-blur">
        <div className="tw:mx-auto tw:flex tw:h-14 tw:w-full tw:max-w-md tw:items-center tw:justify-between tw:gap-3 tw:px-4">
          <p className="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-semibold">
            <ShieldCheck className="tw:size-5 tw:text-primary" aria-hidden="true" />
            Portaria
            {userName && <span className="tw:font-normal tw:text-muted-foreground">· {userName.split(" ")[0]}</span>}
          </p>
          {onLogout && (
            <Button type="button" variant="ghost" size="sm" onClick={onLogout}>
              <LogOut aria-hidden="true" /> Sair
            </Button>
          )}
        </div>
      </header>
      <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-md tw:flex-1 tw:flex-col tw:px-4 tw:py-5">{children}</div>
    </div>
  )
}

export default function PortariaLayout() {
  const { isAuthResolved, isAuthenticated, user, logout } = useAuth()

  if (!isAuthResolved) return <LoadingSpinner />

  if (!isAuthenticated || !user) {
    return (
      <PortariaShell>
        <PortariaLogin />
      </PortariaShell>
    )
  }

  if (user.role !== "doorman" && user.role !== "admin") return <Navigate to="/" replace />

  return (
    <PortariaShell userName={user.name} onLogout={() => void logout()}>
      <Outlet />
    </PortariaShell>
  )
}
