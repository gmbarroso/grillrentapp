import { Link } from "react-router-dom"
import { Check } from "lucide-react"
import { cn } from "../../lib/utils"
import { MODULE_LABELS, formatMoney, getPlanPricing, isPlanAvailable, type BillingCycle, type Plan } from "./signupData"

interface PlanPickerProps {
  plans: Plan[]
  value: string | null
  onChange?: (planId: string) => void
  billingCycle: BillingCycle
  recommendedPlanId?: string
  getSignupHref?: (plan: Plan) => string
}

export function PlanPicker({ plans, value, onChange, billingCycle, recommendedPlanId, getSignupHref }: PlanPickerProps) {
  return (
    <fieldset className={cn("tw:m-0 tw:grid tw:gap-3 tw:p-0", getSignupHref && (plans.length === 2 ? "tw:lg:grid-cols-2" : "tw:lg:grid-cols-3"))}>
      <legend className="tw:sr-only">Planos disponíveis para teste</legend>
      {plans.map((plan) => {
        const isAvailable = isPlanAvailable(plan)
        const isSelected = isAvailable && value === plan.id
        const unitRange = plan.maxUnits ? `Até ${plan.maxUnits} unidades` : plan.minUnits > 1 ? `A partir de ${plan.minUnits} unidades` : "Qualquer quantidade de unidades"
        const price = getPlanPricing(plan, billingCycle)
        const Card = getSignupHref ? "article" : "label"
        return (
          <Card
            key={plan.id}
            className={cn(
              "tw:relative tw:flex tw:flex-col tw:gap-4 tw:rounded-xl tw:border tw:bg-card tw:p-5 tw:transition-[border-color,box-shadow]",
              isAvailable && !getSignupHref ? "tw:cursor-pointer tw:has-[:focus-visible]:ring-[3px] tw:has-[:focus-visible]:ring-ring/50" : !isAvailable ? "tw:bg-muted/40" : "",
              isSelected ? "tw:border-primary tw:shadow-md tw:shadow-primary/10" : "tw:border-border",
              isAvailable && !isSelected && "tw:hover:border-primary/40",
            )}
          >
            {!getSignupHref && <input
              type="radio"
              name="plan"
              value={plan.id}
              checked={isSelected}
              disabled={!isAvailable}
              onChange={() => onChange?.(plan.id)}
              className="tw:sr-only"
              aria-describedby={`${plan.id}-modules`}
            />}
            <div className="tw:flex tw:flex-wrap tw:items-start tw:gap-4">
              {!getSignupHref && <span
                className={cn(
                  "tw:mt-0.5 tw:flex tw:size-5 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border-2",
                  isSelected ? "tw:border-primary tw:bg-primary tw:text-primary-foreground" : "tw:border-border",
                )}
                aria-hidden="true"
              >
                {isSelected && <Check className="tw:size-3" strokeWidth={3} />}
              </span>}
              <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col tw:gap-1">
                <span className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                  <span className={cn("tw:text-base tw:font-semibold", !isAvailable && "tw:text-muted-foreground")}>{plan.name}</span>
                  {plan.id === recommendedPlanId && <span className="tw:rounded-full tw:bg-success/10 tw:px-2 tw:py-0.5 tw:text-xs tw:font-semibold tw:text-success">Indicado para você</span>}
                  {!isAvailable && (
                    <span className="tw:rounded-full tw:bg-muted tw:px-2 tw:py-0.5 tw:text-xs tw:font-semibold tw:text-muted-foreground">Em breve</span>
                  )}
                </span>
                <span className="tw:text-sm tw:text-muted-foreground">{unitRange}</span>
              </div>
              <div className={cn("tw:flex tw:flex-col tw:gap-1", getSignupHref && "tw:w-full", !isAvailable && "tw:text-muted-foreground")}>
                <span className="tw:flex tw:items-baseline tw:gap-1">
                  <span className="tw:text-2xl tw:font-semibold tw:tracking-tight">{formatMoney(price.monthlyEquivalent)}</span>
                  <span className="tw:text-xs tw:text-muted-foreground">/mês{billingCycle === "annual" ? " equivalente" : ""}</span>
                </span>
                {billingCycle === "annual" ? <>
                  <span className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">{formatMoney(price.total)}/ano · 5% de desconto</span>
                  <span className="tw:text-xs tw:text-success">Economia de {formatMoney(price.annualSavings)} por ano</span>
                </> : <span className="tw:text-xs tw:text-muted-foreground">Pagamento mensal</span>}
              </div>
            </div>
            <ul id={`${plan.id}-modules`} className="tw:m-0 tw:flex tw:list-none tw:flex-wrap tw:gap-x-5 tw:gap-y-2 tw:p-0 tw:text-sm">
              {plan.modules.map((module) => (
                <li key={module} className={cn("tw:flex tw:items-center tw:gap-1.5", isAvailable ? "tw:text-foreground/85" : "tw:text-muted-foreground")}>
                  <Check className={cn("tw:size-3.5", isAvailable ? "tw:text-success" : "tw:text-muted-foreground")} aria-hidden="true" />
                  {MODULE_LABELS[module]}
                </li>
              ))}
            </ul>
            {!isAvailable && (
              <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">Disponível para teste assim que todos os módulos deste plano forem lançados.</p>
            )}
            {getSignupHref && isAvailable && <Link to={getSignupHref(plan)} className="signup-cta tw:mt-auto tw:inline-flex tw:items-center tw:justify-center tw:rounded-full tw:px-5 tw:py-3 tw:text-sm tw:font-semibold">Testar este plano</Link>}
          </Card>
        )
      })}
    </fieldset>
  )
}
