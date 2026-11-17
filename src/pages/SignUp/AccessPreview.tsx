import { Building2 } from "lucide-react"
import { cn } from "../../lib/utils"

interface AccessPreviewProps {
  organizationName: string
  organizationCode: string
  planName?: string
  className?: string
}

export function AccessPreview({ organizationName, organizationCode, planName, className }: AccessPreviewProps) {
  const hasName = organizationName.trim().length > 0
  const hasCode = organizationCode.length > 0

  return (
    <figure
      className={cn("tw:m-0 tw:flex tw:flex-col tw:gap-5 tw:rounded-2xl tw:border tw:border-border tw:bg-card tw:p-5 tw:text-card-foreground tw:shadow-xl tw:shadow-brand/20", className)}
      aria-label="Prévia do acesso dos moradores"
    >
      <div className="tw:flex tw:items-center tw:gap-3">
        <span className="tw:flex tw:size-11 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-xl tw:bg-primary/10 tw:text-primary">
          <Building2 className="tw:size-5" aria-hidden="true" />
        </span>
        <div className="tw:flex tw:min-w-0 tw:flex-col">
          <span className="tw:text-xs tw:font-medium tw:text-muted-foreground">Condomínio</span>
          <span className={cn("tw:truncate tw:text-base tw:font-semibold", !hasName && "tw:text-muted-foreground")}>
            {hasName ? organizationName : "Nome do seu condomínio"}
          </span>
        </div>
        {planName && (
          <span className="tw:ml-auto tw:shrink-0 tw:rounded-full tw:bg-success/10 tw:px-2.5 tw:py-1 tw:text-xs tw:font-semibold tw:text-success">
            {planName}
          </span>
        )}
      </div>

      <div className="tw:flex tw:flex-col tw:gap-2 tw:rounded-xl tw:bg-muted tw:p-4">
        <span className="tw:text-xs tw:font-medium tw:text-muted-foreground">Código que os moradores digitam no login</span>
        <span
          className={cn(
            "tw:break-all tw:font-mono tw:text-lg tw:font-semibold tw:uppercase tw:tracking-wide",
            hasCode ? "tw:text-foreground" : "tw:text-muted-foreground",
          )}
        >
          # {hasCode ? organizationCode : "seu-codigo"}
        </span>
      </div>

      <figcaption className="tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
        Moradores entram com este código, o número do apartamento e o bloco.
      </figcaption>
    </figure>
  )
}
