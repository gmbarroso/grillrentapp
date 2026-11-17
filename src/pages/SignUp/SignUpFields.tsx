import type React from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "../../components/ui/button"

interface FieldProps {
  label: string
  htmlFor: string
  hint?: React.ReactNode
  optional?: boolean
  children: React.ReactNode
}

export function Field({ label, htmlFor, hint, optional, children }: FieldProps) {
  const hintId = hint ? `${htmlFor}-hint` : undefined
  return (
    <div className="tw:flex tw:flex-col tw:gap-2">
      <label htmlFor={htmlFor} className="tw:flex tw:items-baseline tw:justify-between tw:gap-2 tw:text-sm tw:font-medium">
        {label}
        {optional && <span className="tw:text-xs tw:font-normal tw:text-muted-foreground">Opcional</span>}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="tw:flex tw:items-start tw:gap-2 tw:rounded-lg tw:bg-destructive/10 tw:px-4 tw:py-3 tw:text-sm tw:text-destructive">
      <AlertCircle className="tw:mt-0.5 tw:size-4 tw:shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}

export function StepHeading({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <div className="tw:flex tw:flex-col tw:gap-2">
      <span className="tw:text-sm tw:font-semibold tw:text-primary">Etapa {step} de 4</span>
      <h2 className="tw:text-balance tw:text-3xl tw:font-semibold tw:tracking-tight">{title}</h2>
      <p className="tw:text-pretty tw:text-base tw:leading-relaxed tw:text-muted-foreground">{description}</p>
    </div>
  )
}

export function ReviewSection({ title, onEdit, children }: { title: string; onEdit?: () => void; children: React.ReactNode }) {
  return (
    <section className="tw:flex tw:flex-col tw:gap-3 tw:border-b tw:border-border tw:pb-5 tw:last:border-b-0 tw:last:pb-0">
      <div className="tw:flex tw:items-center tw:justify-between tw:gap-2">
        <h3 className="tw:text-sm tw:font-semibold">{title}</h3>
        {onEdit && (
          <Button type="button" variant="link" size="sm" className="tw:h-auto tw:px-0" onClick={onEdit}>
            Editar<span className="tw:sr-only"> {title.toLowerCase()}</span>
          </Button>
        )}
      </div>
      <dl className="tw:m-0 tw:grid tw:grid-cols-[minmax(0,8rem)_minmax(0,1fr)] tw:gap-x-4 tw:gap-y-2 tw:text-sm">{children}</dl>
    </section>
  )
}

export function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="tw:text-muted-foreground">{label}</dt>
      <dd className="tw:m-0 tw:break-words tw:font-medium">{value}</dd>
    </>
  )
}
