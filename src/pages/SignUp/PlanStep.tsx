import { useState } from "react"
import { Building2, Info, Pencil } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { BillingToggle } from "./BillingToggle"
import { PlanPicker } from "./PlanPicker"
import { StepHeading } from "./SignUpFields"
import { TRIAL_DAYS, UNIT_COUNT_ERROR, describePlanPrice, formatUnitCount, getApplicablePlans, parseUnitCount, type BillingCycle, type Plan } from "./signupData"

interface PlanStepProps {
  plans: Plan[]
  unitCount: number
  onUnitCountChange: (count: number) => void
  selectedPlan: Plan | null
  onSelectPlan: (planId: string) => void
  notice: string | null
  billingCycle: BillingCycle
  onBillingCycleChange: (cycle: BillingCycle) => void
}

export function PlanStep({ plans: catalogPlans, unitCount, onUnitCountChange, selectedPlan, onSelectPlan, notice, billingCycle, onBillingCycleChange }: PlanStepProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(String(unitCount))
  const [draftError, setDraftError] = useState<string | null>(null)
  const plans = getApplicablePlans(unitCount, catalogPlans)

  const startEditing = () => {
    setDraft(String(unitCount))
    setDraftError(null)
    setIsEditing(true)
  }

  const saveDraft = () => {
    const parsed = parseUnitCount(draft)
    if (parsed === null) return setDraftError(UNIT_COUNT_ERROR)
    onUnitCountChange(parsed)
    setIsEditing(false)
  }

  return (
    <>
      <StepHeading
        step={2}
        title="Escolha o plano para testar"
        description={`Experimente o seu.Zé por ${TRIAL_DAYS} dias grátis. O teste começa quando seu condomínio estiver pronto para uso.`}
      />

      <div className="tw:flex tw:flex-col tw:gap-3 tw:rounded-xl tw:bg-muted tw:p-4">
        {isEditing ? (
          <div className="tw:flex tw:flex-col tw:gap-2">
            <label htmlFor="unitCountEdit" className="tw:text-sm tw:font-medium">Quantas unidades seu condomínio tem?</label>
            <div className="tw:flex tw:flex-col tw:gap-2 tw:sm:flex-row">
              <Input
                id="unitCountEdit"
                className="tw:h-11 tw:bg-card tw:text-base tw:sm:max-w-40"
                inputMode="numeric"
                autoComplete="off"
                value={draft}
                onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.nativeEvent.isComposing || e.keyCode === 229) return
                  e.preventDefault()
                  saveDraft()
                }}
                aria-invalid={Boolean(draftError)}
                aria-describedby={draftError ? "unitCountEdit-error" : undefined}
                autoFocus
              />
              <div className="tw:flex tw:gap-2">
                <Button type="button" className="tw:h-11 tw:flex-1 tw:sm:flex-none" onClick={saveDraft}>Atualizar</Button>
                <Button type="button" variant="ghost" className="tw:h-11 tw:flex-1 tw:sm:flex-none" onClick={() => setIsEditing(false)}>Cancelar</Button>
              </div>
            </div>
            {draftError && <p id="unitCountEdit-error" className="tw:text-sm tw:text-destructive">{draftError}</p>}
          </div>
        ) : (
          <div className="tw:flex tw:items-center tw:justify-between tw:gap-3">
            <p className="tw:flex tw:items-center tw:gap-2 tw:text-sm">
              <Building2 className="tw:size-4 tw:text-primary" aria-hidden="true" />
              <span>
                Seu condomínio tem <span className="tw:font-semibold">{formatUnitCount(unitCount)}</span>
              </span>
            </p>
            <Button type="button" variant="link" className="tw:h-auto tw:gap-1 tw:px-0 tw:font-semibold" onClick={startEditing}>
              <Pencil className="tw:size-3.5" aria-hidden="true" /> Editar
            </Button>
          </div>
        )}
      </div>

      <div role="status" aria-live="polite" className="tw:empty:hidden">
        {notice && (
          <p className="tw:flex tw:items-start tw:gap-2 tw:rounded-lg tw:border tw:border-primary/30 tw:bg-primary/5 tw:p-3 tw:text-sm tw:leading-relaxed">
            <Info className="tw:mt-0.5 tw:size-4 tw:shrink-0 tw:text-primary" aria-hidden="true" />
            {notice}
          </p>
        )}
      </div>

      <BillingToggle value={billingCycle} onChange={onBillingCycleChange} />
      <PlanPicker plans={plans} value={selectedPlan?.id ?? null} onChange={onSelectPlan} billingCycle={billingCycle} />

      <div aria-live="polite">
        {selectedPlan && (
          <div className="tw:flex tw:flex-col tw:gap-1 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-5">
            <p className="tw:text-base tw:font-semibold">
              {selectedPlan.name} <span className="tw:font-normal tw:text-muted-foreground">· {formatUnitCount(unitCount)}</span>
            </p>
            <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
              <span className="tw:font-semibold tw:text-success">R$ 0 durante o teste</span> · {describePlanPrice(selectedPlan, billingCycle)} se você decidir continuar
            </p>
          </div>
        )}
      </div>
    </>
  )
}
