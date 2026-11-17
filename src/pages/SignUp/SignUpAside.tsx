import { Check } from "lucide-react"
import { cn } from "../../lib/utils"
import { AccessPreview } from "./AccessPreview"
import { STEPS, type Step } from "./signupData"

interface SignUpAsideProps {
  step: Step
  organizationName: string
  organizationCode: string
  planName?: string
}

export function SignUpAside({ step, organizationName, organizationCode, planName }: SignUpAsideProps) {
  return (
    <aside className="tw:sticky tw:top-0 tw:hidden tw:h-dvh tw:flex-col tw:gap-10 tw:overflow-y-auto tw:bg-brand tw:px-10 tw:py-10 tw:text-brand-foreground tw:lg:flex tw:xl:px-14">
      <div className="tw:flex tw:items-center tw:gap-3">
        <img src="/images/seu-ze-mascot.png" alt="" className="tw:size-11 tw:rounded-full tw:bg-brand-foreground/10" />
        <span className="tw:text-xl tw:font-extrabold tw:tracking-tight">
          Seu.<span className="tw:text-brand-highlight">Zé</span>
        </span>
      </div>

      <div className="tw:flex tw:flex-col tw:gap-3">
        <h1 className="tw:text-balance tw:text-3xl tw:font-semibold tw:leading-tight tw:xl:text-4xl">
          Seu condomínio no ar em quatro passos.
        </h1>
        <p className="tw:max-w-sm tw:text-pretty tw:text-base tw:leading-relaxed tw:text-brand-foreground/75">
          Configure o espaço da sua comunidade e convide os moradores logo em seguida.
        </p>
      </div>

      <ol className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:p-0" aria-label="Etapas do cadastro">
        {STEPS.map((item, index) => {
          const number = (index + 1) as Step
          const isDone = number < step
          const isActive = number === step
          const isLast = index === STEPS.length - 1
          return (
            <li key={item.label} className="tw:flex tw:gap-4" aria-current={isActive ? "step" : undefined}>
              <div className="tw:flex tw:flex-col tw:items-center">
                <span
                  className={cn(
                    "tw:flex tw:size-8 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:text-sm tw:font-semibold",
                    isDone && "tw:bg-brand-highlight tw:text-brand",
                    isActive && "tw:bg-brand-foreground tw:text-brand",
                    !isDone && !isActive && "tw:border tw:border-brand-foreground/30 tw:text-brand-foreground/60",
                  )}
                >
                  {isDone ? <Check className="tw:size-4" aria-hidden="true" /> : number}
                </span>
                {!isLast && <span className={cn("tw:my-1 tw:w-px tw:flex-1 tw:min-h-6", isDone ? "tw:bg-brand-highlight" : "tw:bg-brand-foreground/20")} aria-hidden="true" />}
              </div>
              <div className={cn("tw:flex tw:flex-col tw:gap-0.5 tw:pt-1", !isLast && "tw:pb-6")}>
                <span className={cn("tw:text-sm tw:font-semibold", !isDone && !isActive && "tw:text-brand-foreground/60")}>
                  {item.label}
                  {isDone && <span className="tw:sr-only"> (concluída)</span>}
                </span>
                <span className="tw:text-sm tw:text-brand-foreground/60">{item.description}</span>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="tw:mt-auto tw:flex tw:flex-col tw:gap-3">
        <span className="tw:text-xs tw:font-semibold tw:uppercase tw:tracking-widest tw:text-brand-foreground/60">Prévia ao vivo</span>
        <AccessPreview organizationName={organizationName} organizationCode={organizationCode} planName={step >= 2 ? planName : undefined} />
      </div>
    </aside>
  )
}
