import { useLocation, useNavigate } from "react-router-dom"
import { RotateCcw } from "lucide-react"
import { usePrototype, type ViewAs } from "./prototypeStore"
import { BASE_PATH } from "./shared"

const ROLES: { value: ViewAs; label: string; home: string }[] = [
  { value: "resident", label: "Morador", home: `${BASE_PATH}/morador` },
  { value: "admin", label: "Admin", home: `${BASE_PATH}/admin/recursos` },
  { value: "doorman", label: "Porteiro", home: `${BASE_PATH}/porteiro` },
]

export function RoleSwitcher() {
  const { viewAs, setViewAs, reset } = usePrototype()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <div className="tw:fixed tw:inset-x-0 tw:bottom-4 tw:z-50 tw:mx-auto tw:flex tw:w-fit tw:items-center tw:gap-2 tw:rounded-full tw:border tw:border-border tw:bg-card tw:py-1.5 tw:pl-4 tw:pr-1.5 tw:text-card-foreground tw:shadow-lg">
      <span className="tw:hidden tw:text-xs tw:font-medium tw:text-muted-foreground tw:sm:inline">Protótipo · ver como</span>
      <div role="group" aria-label="Ver o protótipo como" className="tw:flex tw:gap-1 tw:rounded-full tw:bg-muted tw:p-1">
        {ROLES.map((role) => (
          <button
            key={role.value}
            type="button"
            aria-pressed={viewAs === role.value}
            onClick={() => {
              setViewAs(role.value)
              if (!(role.value === "resident" && pathname.startsWith(`${BASE_PATH}/morador`))) navigate(role.home)
            }}
            className={`tw:h-8 tw:rounded-full tw:px-3 tw:text-sm tw:font-medium tw:transition-colors ${viewAs === role.value ? "tw:bg-primary tw:text-primary-foreground" : "tw:text-muted-foreground tw:hover:text-foreground"}`}
          >
            {role.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          reset()
          navigate(`${BASE_PATH}/morador`)
        }}
        aria-label="Recomeçar o protótipo com os dados de exemplo"
        title="Recomeçar"
        className="tw:flex tw:size-8 tw:items-center tw:justify-center tw:rounded-full tw:text-muted-foreground tw:hover:bg-muted tw:hover:text-foreground"
      >
        <RotateCcw className="tw:size-4" aria-hidden="true" />
      </button>
    </div>
  )
}
