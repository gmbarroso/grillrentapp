import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "pagination-controls": [
    "tw:flex tw:items-center tw:gap-[0.55rem] tw:flex-wrap tw:[&.pagination-separated]:mt-[0.8rem]",
    "tw:[&.pagination-separated]:pt-[0.65rem] tw:[&.pagination-separated]:border-t",
    "tw:[&.pagination-separated]:border-solid tw:[&.pagination-separated]:border-border tw:[&.compact]:mt-0",
    "tw:max-[760.02px]:[&.pagination-separated]:pt-[0.55rem]",
  ],
  "pagination-page-info": "tw:text-muted-foreground tw:font-semibold tw:text-sm",
  "pagination-limit": [
    "tw:ml-auto tw:inline-flex tw:items-center tw:gap-[0.4rem] tw:text-muted-foreground tw:font-semibold tw:text-sm",
    "tw:[&_select]:p-[0.4rem] tw:max-[760.02px]:ml-0",
  ],
})
