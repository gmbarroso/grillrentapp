import { useId } from "react"
import { Input as UiInput } from "../../components/ui/input"
import { Switch } from "../../components/ui/switch"

export interface ResourceAccessRules {
  requiresGuestList: boolean
  feeText: string
}

export const EMPTY_ACCESS_RULES: ResourceAccessRules = { requiresGuestList: false, feeText: "" }

export const MAX_BOOKING_FEE_CENTS = 100_000

/** Parses a BRL amount typed as "50", "50,00" or "1.250,50". Returns null when invalid. */
export const parseFeeToCents = (text: string): number | null => {
  const trimmed = text.trim()
  if (!trimmed) return 0
  const normalized = trimmed.replace(/\./g, "").replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  const cents = Math.round(Number(normalized) * 100)
  return cents <= MAX_BOOKING_FEE_CENTS ? cents : null
}

export const centsToFeeText = (cents?: number | null) => (cents ? (cents / 100).toFixed(2).replace(".", ",") : "")

interface ResourceAccessRulesFieldsProps {
  value: ResourceAccessRules
  onChange: (next: ResourceAccessRules) => void
}

export default function ResourceAccessRulesFields({ value, onChange }: ResourceAccessRulesFieldsProps) {
  const switchId = useId()
  const feeId = useId()
  const feeHintId = useId()

  return (
    <fieldset className="tw:flex tw:flex-col tw:gap-4 tw:rounded-lg tw:border tw:border-border tw:p-4">
      <legend className="tw:px-1 tw:text-sm tw:font-semibold">Regras de acesso</legend>

      <div className="tw:flex tw:items-start tw:justify-between tw:gap-4">
        <label htmlFor={switchId} className="tw:flex tw:flex-col tw:gap-1">
          <span className="tw:text-sm tw:font-medium">Exigir lista de convidados</span>
          <span className="tw:text-xs tw:font-normal tw:leading-relaxed tw:text-muted-foreground">
            A reserva só é confirmada quando o morador envia a lista. A portaria usa essa lista para liberar a entrada.
          </span>
        </label>
        <Switch id={switchId} checked={value.requiresGuestList} onChange={(event) => onChange({ ...value, requiresGuestList: event.target.checked })} />
      </div>

      <div className="tw:flex tw:flex-col tw:gap-1.5">
        <label htmlFor={feeId} className="tw:text-sm tw:font-medium">Taxa de reserva (R$)</label>
        <UiInput
          id={feeId}
          inputMode="decimal"
          placeholder="0,00"
          value={value.feeText}
          onChange={(event) => onChange({ ...value, feeText: event.target.value })}
          aria-describedby={feeHintId}
          maxLength={10}
          className="tw:sm:max-w-40"
        />
        <small id={feeHintId} className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
          Deixe em branco para reservas gratuitas. Com taxa, a reserva é confirmada após o pagamento.
        </small>
      </div>
    </fieldset>
  )
}
