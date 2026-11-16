import type React from "react"
import { Loader2 } from "lucide-react"
import { useToast } from "../../context/ToastContext"
import { Button as UiButton } from "../ui/button"
import { cn } from "../../lib/utils"

export type ButtonVariant = "primary" | "secondary" | "danger" | "dark" | "link"
export type ButtonSize = "sm" | "md" | "lg"
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: React.ReactNode
  isLoading?: boolean
  loadingText?: string
  showToastOnClick?: { message: string; type: "success" | "error" }
  fullWidth?: boolean
}
const variants = { primary: "default", secondary: "secondary", danger: "destructive", dark: "outline", link: "link" } as const
const sizes = { sm: "sm", md: "default", lg: "lg" } as const

export default function Button({ variant = "primary", size = "md", children, className, isLoading = false, loadingText, showToastOnClick, fullWidth = false, onClick, disabled, ...props }: ButtonProps) {
  const { showToast } = useToast()
  return (
    <UiButton variant={variants[variant]} size={sizes[size]} className={cn("button", `button-${variant}`, fullWidth && "tw:w-full", className)} disabled={disabled || isLoading} aria-busy={isLoading} onClick={(event) => {
      if (disabled || isLoading) return
      onClick?.(event)
      if (showToastOnClick) showToast(showToastOnClick.message, showToastOnClick.type)
    }} {...props}>
      {isLoading ? <><Loader2 className="tw:animate-spin" aria-hidden="true" />{loadingText || (typeof children === "string" ? children : "Carregando...")}</> : children}
    </UiButton>
  )
}
