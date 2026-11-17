import { CalendarClock } from "lucide-react"
import { useOrganizationSettings } from "../../hooks/organization/useOrganizationSettings"

const DAY_MS = 24 * 60 * 60 * 1000

export function TrialNotice() {
  const { organization } = useOrganizationSettings()
  const trialEndsAt = organization?.trialEndsAt ? new Date(organization.trialEndsAt) : null
  if (!trialEndsAt || Number.isNaN(trialEndsAt.getTime())) return null

  const formattedDate = trialEndsAt.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: organization?.timezone || undefined })
  const daysLeft = Math.ceil((trialEndsAt.getTime() - Date.now()) / DAY_MS)
  const hasEnded = daysLeft <= 0

  return (
    <section className="tw:flex tw:items-start tw:gap-3 tw:rounded-xl tw:border tw:border-primary/25 tw:bg-primary/5 tw:p-4" aria-label="Período de teste">
      <CalendarClock className="tw:mt-0.5 tw:size-5 tw:shrink-0 tw:text-primary" aria-hidden="true" />
      <div className="tw:flex tw:flex-col tw:gap-1">
        <p className="tw:text-sm tw:font-semibold">
          {hasEnded ? `Seu teste grátis terminou em ${formattedDate}` : `Seu teste grátis termina em ${formattedDate}`}
          {!hasEnded && <span className="tw:font-normal tw:text-muted-foreground">{` · ${daysLeft} ${daysLeft === 1 ? "dia restante" : "dias restantes"}`}</span>}
        </p>
        <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
          A primeira cobrança só acontece se o condomínio confirmar que quer continuar ao fim do teste.
        </p>
      </div>
    </section>
  )
}
