import { useId } from "react"
import { cn } from "../../lib/utils"
import { ANNUAL_DISCOUNT_PERCENT, type BillingCycle } from "./signupData"

interface BillingToggleProps {
  value: BillingCycle
  onChange: (cycle: BillingCycle) => void
}

export function BillingToggle({ value, onChange }: BillingToggleProps) {
  const id = useId()
  return (
    <fieldset className="tw:m-0 tw:flex tw:w-fit tw:gap-1 tw:rounded-full tw:border tw:border-border tw:bg-muted tw:p-1">
      <legend className="tw:sr-only">Periodicidade do plano</legend>
      {(["monthly", "annual"] as const).map((cycle) => (
        <label key={cycle} className={cn("tw:relative tw:flex tw:cursor-pointer tw:items-center tw:gap-2 tw:rounded-full tw:px-4 tw:py-2.5 tw:text-sm tw:font-semibold tw:transition-colors tw:has-[:focus-visible]:ring-2 tw:has-[:focus-visible]:ring-ring", value === cycle ? "tw:bg-card tw:text-primary tw:shadow-sm" : "tw:text-muted-foreground")}>
          <input className="tw:sr-only" type="radio" name={`${id}-billing`} value={cycle} checked={value === cycle} onChange={() => onChange(cycle)} />
          {cycle === "monthly" ? "Mensal" : "Anual"}
          {cycle === "annual" && <span className="tw:rounded-full tw:bg-success/10 tw:px-2 tw:py-0.5 tw:text-xs tw:text-success">−{ANNUAL_DISCOUNT_PERCENT}%</span>}
        </label>
      ))}
    </fieldset>
  )
}
