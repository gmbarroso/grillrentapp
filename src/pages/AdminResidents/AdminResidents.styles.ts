import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-residents-page": "tw:flex tw:flex-col tw:gap-[0.95rem]",
  "admin-page-heading": [
    "tw:[&_h2]:m-0 tw:[&_h2]:text-2xl tw:[&_h2]:text-foreground tw:[&_p]:m-[0.24rem_0_0]",
    "tw:[&_p]:text-muted-foreground tw:[&.with-action]:flex tw:[&.with-action]:justify-between",
    "tw:[&.with-action]:items-center tw:[&.with-action]:gap-[0.8rem] tw:max-[760.02px]:[&.with-action]:items-start",
    "tw:max-[760.02px]:[&.with-action]:flex-col tw:max-[760.02px]:[&_h2]:text-2xl",
  ],
  "admin-filter-card": "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[0.78rem]",
  "admin-table-card": "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[0.78rem]",
  "admin-search-input": [
    "tw:flex tw:items-center tw:gap-[0.45rem] tw:border tw:border-solid tw:border-border tw:rounded-md",
    "tw:p-[0.35rem_0.55rem] tw:[&_svg]:text-muted-foreground tw:[&_input]:border-0 tw:[&_input]:w-full",
    "tw:[&_input]:bg-transparent",
  ],
  "admin-table-scroll": [
    "tw:overflow-x-auto tw:[&_table]:w-full tw:[&_table]:[border-collapse:collapse] tw:[&_table]:min-w-[860px]",
    "tw:[&_th]:p-[0.62rem_0.38rem] tw:[&_th]:text-left tw:[&_th]:border-b tw:[&_th]:border-solid",
    "tw:[&_th]:border-border tw:[&_th]:text-sm tw:[&_td]:p-[0.62rem_0.38rem] tw:[&_td]:text-left tw:[&_td]:border-b",
    "tw:[&_td]:border-solid tw:[&_td]:border-border tw:[&_td]:text-sm tw:[&_td]:text-foreground",
  ],
  "resident-name-cell": "tw:flex tw:items-center tw:gap-2",
  "resident-avatar": [
    "tw:w-[30px] tw:h-[30px] tw:rounded-full tw:bg-secondary tw:text-primary tw:inline-flex tw:items-center",
    "tw:justify-center tw:text-xs tw:font-bold",
  ],
  "role-pill": [
    "tw:p-[0.2rem_0.5rem] tw:rounded-md tw:text-xs tw:border tw:border-solid tw:border-border",
    "tw:[&.admin]:text-primary tw:[&.admin]:border-border tw:[&.admin]:bg-card",
    "tw:[&.resident]:text-muted-foreground tw:[&.resident]:bg-secondary",
  ],
  "resident-actions": "tw:flex tw:gap-[0.35rem]",
  "table-icon-button": "tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:cursor-pointer tw:[&.danger]:text-destructive",
  "admin-residents-pagination": "tw:p-[0_0.2rem]",
  "resident-modal": [
    "tw:flex tw:flex-col tw:gap-[0.7rem] tw:[&_h3]:m-0 tw:[&_h3]:text-lg tw:[&_h3]:text-foreground",
    "tw:[&_p]:m-[0.2rem_0_0.5rem] tw:[&_p]:text-muted-foreground tw:[&_label]:flex tw:[&_label]:flex-col",
    "tw:[&_label]:gap-[0.35rem] tw:[&_label]:text-foreground tw:[&_label]:text-sm",
    "tw:[&_label_small]:text-muted-foreground tw:[&_label_small]:text-xs tw:[&_label_small]:font-normal",
    "tw:[&_input]:p-[0.58rem_0.65rem] tw:[&_select]:p-[0.58rem_0.65rem]",
  ],
  "resident-password-wrap": [
    "tw:flex tw:items-center tw:border tw:border-solid tw:border-border tw:rounded-md tw:overflow-hidden tw:bg-card",
    "tw:[&_input]:border-0 tw:[&_input]:flex-1",
  ],
  "resident-password-toggle": "tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:p-[0_0.65rem] tw:cursor-pointer",
  "resident-modal-grid": "tw:grid tw:grid-cols-[1fr_130px] tw:gap-[0.8rem] tw:max-[760.02px]:grid-cols-[1fr]",
  "resident-modal-actions": "tw:flex tw:justify-end tw:gap-[0.6rem] tw:mt-[0.2rem] tw:max-[760.02px]:flex-col-reverse",
})
