import { RotateCcw } from "lucide-react"
import { DEMO_ROLES, readDemoRole, switchDemoRole, type DemoRole } from "./demoMode"
import { resetDevMockDb } from "./mockApi"

export default function DemoRoleSwitcher() {
  const activeRole = readDemoRole()
  if (!activeRole) return null

  return (
    <div
      role="group"
      aria-label="Modo demonstração: trocar perfil"
      className="tw:fixed tw:bottom-4 tw:left-1/2 tw:z-[60] tw:flex tw:-translate-x-1/2 tw:items-center tw:gap-1 tw:rounded-full tw:border tw:border-border tw:bg-popover tw:p-1 tw:text-popover-foreground tw:shadow-lg"
    >
      <span className="tw:hidden tw:px-2 tw:text-xs tw:font-medium tw:text-muted-foreground tw:sm:inline">Demo</span>
      {(Object.keys(DEMO_ROLES) as DemoRole[]).map((role) => (
        <button
          key={role}
          type="button"
          aria-pressed={role === activeRole}
          onClick={() => switchDemoRole(role)}
          className={`tw:h-8 tw:rounded-full tw:px-3 tw:text-sm tw:font-medium tw:transition-colors ${
            role === activeRole ? "tw:bg-primary tw:text-primary-foreground" : "tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground"
          }`}
        >
          {DEMO_ROLES[role].label}
        </button>
      ))}
      <button
        type="button"
        onClick={() => {
          resetDevMockDb()
          window.location.reload()
        }}
        aria-label="Restaurar dados de exemplo"
        title="Restaurar dados de exemplo"
        className="tw:flex tw:size-8 tw:items-center tw:justify-center tw:rounded-full tw:text-muted-foreground tw:hover:bg-accent tw:hover:text-foreground"
      >
        <RotateCcw className="tw:size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
