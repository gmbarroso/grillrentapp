import { forwardRef, type ComponentProps } from "react"
import { cn } from "../../lib/utils"

// Mantém os eventos nativos dos formulários, com estados visuais compartilhados.
export const Switch = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type">>(function Switch({ className, ...props }, ref) {
  return (
    <span className={cn("tw:relative tw:inline-flex tw:h-6 tw:w-10 tw:shrink-0", className)}>
      <input ref={ref} type="checkbox" role="switch" data-slot="switch" className="tw:peer tw:absolute tw:inset-0 tw:z-10 tw:m-0 tw:h-full tw:w-full tw:cursor-pointer tw:opacity-0 tw:disabled:cursor-not-allowed" {...props} />
      <span data-slot="switch-track" aria-hidden="true" className="tw:inline-flex tw:h-6 tw:w-10 tw:cursor-pointer tw:items-center tw:rounded-full tw:border tw:border-transparent tw:bg-border tw:p-[3px] tw:transition-colors tw:duration-200 tw:peer-checked:bg-primary tw:peer-checked:[&>span]:translate-x-4 tw:peer-focus-visible:ring-[3px] tw:peer-focus-visible:ring-ring/50 tw:peer-disabled:cursor-not-allowed tw:peer-disabled:opacity-50 tw:motion-reduce:transition-none">
        <span className="tw:pointer-events-none tw:size-4 tw:rounded-full tw:bg-white tw:shadow-sm tw:transition-transform tw:duration-200 tw:motion-reduce:transition-none" />
      </span>
    </span>
  )
})
