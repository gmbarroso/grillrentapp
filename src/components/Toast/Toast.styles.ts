import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "toast": [
    "tw:fixed tw:bottom-[20px] tw:right-[20px] tw:p-[10px_20px] tw:rounded-sm tw:text-primary-foreground tw:text-sm",
    "tw:flex tw:items-center tw:justify-between tw:z-[9999] tw:animate-none tw:shadow-sm",
    "tw:max-[768.02px]:bottom-[70px]",
  ],
  "toast-success": "tw:bg-success",
  "toast-error": "tw:bg-destructive",
  "toast-message": "tw:mr-[10px]",
  "toast-close": "tw:[background:none] tw:border-0 tw:text-primary-foreground tw:text-lg tw:cursor-pointer",
})
