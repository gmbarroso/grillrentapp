import { Check } from "lucide-react"
import { cn } from "../../lib/utils"
import { PLANS } from "./signupData"

interface PlanPickerProps {
  value: string
  onChange: (planId: string) => void
}

export function PlanPicker({ value, onChange }: PlanPickerProps) {
  return (
    <fieldset className="tw:m-0 tw:flex tw:flex-col tw:gap-3 tw:p-0">
      <legend className="tw:sr-only">Planos mensais</legend>
      {PLANS.map((plan) => {
        const isSelected = value === plan.id
        return (
          <label
            key={plan.id}
            className={cn(
              "tw:relative tw:flex tw:cursor-pointer tw:flex-col tw:gap-4 tw:rounded-xl tw:border tw:bg-card tw:p-5 tw:transition-[border-color,box-shadow] tw:has-[:focus-visible]:ring-[3px] tw:has-[:focus-visible]:ring-ring/50",
              isSelected ? "tw:border-primary tw:shadow-md tw:shadow-primary/10" : "tw:border-border tw:hover:border-primary/40",
            )}
          >
            <input type="radio" name="plan" value={plan.id} checked={isSelected} onChange={() => onChange(plan.id)} className="tw:sr-only" />
            <div className="tw:flex tw:items-start tw:gap-4">
              <span
                className={cn(
                  "tw:mt-0.5 tw:flex tw:size-5 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border-2 tw:transition-colors",
                  isSelected ? "tw:border-primary tw:bg-primary tw:text-primary-foreground" : "tw:border-border",
                )}
                aria-hidden="true"
              >
                {isSelected && <Check className="tw:size-3" strokeWidth={3} />}
              </span>
              <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-1">
                <span className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                  <span className="tw:text-base tw:font-semibold">{plan.name}</span>
                  {"recommended" in plan && plan.recommended && (
                    <span className="tw:rounded-full tw:bg-primary/10 tw:px-2 tw:py-0.5 tw:text-xs tw:font-semibold tw:text-primary">Mais escolhido</span>
                  )}
                </span>
                <span className="tw:text-sm tw:text-muted-foreground">
                  {plan.description} · {plan.units}
                </span>
              </div>
              <span className="tw:flex tw:shrink-0 tw:items-baseline tw:gap-1">
                <span className="tw:text-xs tw:text-muted-foreground">R$</span>
                <span className="tw:text-2xl tw:font-semibold tw:tracking-tight">{plan.price}</span>
                <span className="tw:text-xs tw:text-muted-foreground">/mês</span>
              </span>
            </div>
            <ul className="tw:m-0 tw:flex tw:list-none tw:flex-wrap tw:gap-x-5 tw:gap-y-2 tw:p-0 tw:pl-9 tw:text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="tw:flex tw:items-center tw:gap-1.5 tw:text-foreground/85">
                  <Check className="tw:size-3.5 tw:text-success" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
          </label>
        )
      })}
    </fieldset>
  )
}
