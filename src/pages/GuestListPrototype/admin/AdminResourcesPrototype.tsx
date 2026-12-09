import { useId, useState } from "react"
import { Badge } from "../../../components/ui/badge"
import { Card, CardContent } from "../../../components/ui/card"
import { Input } from "../../../components/ui/input"
import { Switch } from "../../../components/ui/switch"
import { usePrototype, type Resource } from "../prototypeStore"
import { PageHeader } from "../shared"

const MAX_FEE_CENTS = 1_000_000

function ResourceRow({ resource }: { resource: Resource }) {
  const { updateResource } = usePrototype()
  const [feeText, setFeeText] = useState((resource.feeCents / 100).toFixed(2).replace(".", ","))
  const [feeError, setFeeError] = useState<string | null>(null)
  const switchId = useId()
  const feeId = useId()

  const saveFee = () => {
    const value = Number(feeText.replace(/\./g, "").replace(",", "."))
    if (!Number.isFinite(value) || value < 0 || Math.round(value * 100) > MAX_FEE_CENTS) {
      setFeeError("Valor inválido. Use até R$ 10.000,00.")
      return
    }
    setFeeError(null)
    const cents = Math.round(value * 100)
    setFeeText((cents / 100).toFixed(2).replace(".", ","))
    updateResource(resource.id, { feeCents: cents })
  }

  return (
    <Card>
      <CardContent className="tw:flex tw:flex-col tw:gap-4">
        <div className="tw:flex tw:items-center tw:justify-between tw:gap-3">
          <h2 className="tw:text-base tw:font-semibold">{resource.name}</h2>
          <Badge variant="outline">{resource.type === "daily" ? "Dia inteiro" : "Por hora"}</Badge>
        </div>

        <div className="tw:flex tw:flex-col tw:gap-4 tw:sm:flex-row tw:sm:items-start tw:sm:justify-between">
          <div className="tw:flex tw:flex-col tw:gap-1.5 tw:sm:w-48">
            <label htmlFor={feeId} className="tw:text-sm tw:font-medium">Taxa de uso (R$)</label>
            <Input id={feeId} inputMode="decimal" className="tw:h-10" value={feeText} onChange={(e) => setFeeText(e.target.value)} onBlur={saveFee} aria-invalid={Boolean(feeError)} aria-describedby={`${feeId}-hint`} />
            <p id={`${feeId}-hint`} className={`tw:text-xs ${feeError ? "tw:text-destructive" : "tw:text-muted-foreground"}`}>{feeError ?? "Use 0 para gratuito."}</p>
          </div>

          {resource.type === "daily" ? (
            <div className="tw:flex tw:items-start tw:gap-3 tw:sm:max-w-xs">
              <Switch id={switchId} checked={resource.requiresGuestList} onChange={(e) => updateResource(resource.id, { requiresGuestList: e.target.checked })} />
              <label htmlFor={switchId} className="tw:flex tw:flex-col tw:gap-0.5">
                <span className="tw:text-sm tw:font-medium">Exige lista de convidados</span>
                <span className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">O morador só confirma a reserva depois de enviar a lista. A portaria usa a lista no dia.</span>
              </label>
            </div>
          ) : (
            <p className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:sm:max-w-xs">Recursos por hora aparecem na portaria com apartamento e horário, sem lista de convidados.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function AdminResourcesPrototype() {
  const { resources } = usePrototype()
  return (
    <div className="tw:flex tw:flex-col tw:gap-6">
      <PageHeader eyebrow="Administração" title="Recursos" description="As mudanças valem para as próximas reservas e para as pendentes." />
      <div className="tw:flex tw:flex-col tw:gap-3">
        {resources.map((resource) => <ResourceRow key={resource.id} resource={resource} />)}
      </div>
    </div>
  )
}
