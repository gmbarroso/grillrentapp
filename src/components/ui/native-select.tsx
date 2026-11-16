import { forwardRef, type ComponentProps } from "react"
import { cn } from "../../lib/utils"

// Eventos nativos preservam os formulários e a navegação pelo teclado.
export const NativeSelect = forwardRef<HTMLSelectElement, ComponentProps<"select">>(function NativeSelect({ className, ...props }, ref) {
  return <select ref={ref} data-slot="native-select" className={cn("tw:h-10 tw:w-full tw:min-w-0 tw:rounded-md tw:border tw:border-input tw:bg-card tw:px-3 tw:text-sm tw:text-foreground tw:shadow-xs tw:outline-none tw:focus-visible:border-ring tw:focus-visible:ring-[3px] tw:focus-visible:ring-ring/50 tw:disabled:opacity-50", className)} {...props} />
})
