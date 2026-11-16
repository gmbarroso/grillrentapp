import { forwardRef, type ComponentProps } from "react"
import { cn } from "../../lib/utils"

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Input({ className, type, ...props }, ref) {
  const compact = type === "checkbox" || type === "radio"
  return <input ref={ref} type={type} data-slot={compact ? type : "input"} className={cn(
    compact
      ? "tw:size-4 tw:shrink-0 tw:accent-primary tw:focus-visible:outline-2 tw:focus-visible:outline-ring tw:disabled:opacity-50"
      : "tw:h-10 tw:w-full tw:min-w-0 tw:rounded-md tw:border tw:border-input tw:bg-card tw:px-3 tw:py-2 tw:text-base tw:text-foreground tw:shadow-xs tw:outline-none tw:transition-[color,box-shadow] tw:placeholder:text-muted-foreground tw:focus-visible:border-ring tw:focus-visible:ring-[3px] tw:focus-visible:ring-ring/50 tw:disabled:cursor-not-allowed tw:disabled:opacity-50 tw:md:text-sm tw:aria-invalid:border-destructive",
    className
  )} {...props} />
})
