import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-bookings-page": [
    "tw:flex tw:flex-col tw:gap-[0.95rem] tw:[&_.table-icon-button]:border-0",
    "tw:[&_.table-icon-button]:bg-transparent tw:[&_.table-icon-button]:text-destructive",
    "tw:[&_.table-icon-button]:cursor-pointer tw:[&_.table-icon-button]:inline-flex",
    "tw:[&_.table-icon-button]:items-center tw:[&_.table-icon-button]:justify-center",
    "tw:[&_.table-icon-button]:p-[0.2rem] tw:[&_.table-icon-button_svg]:text-destructive",
  ],
  "admin-page-heading": [
    "tw:[&_h2]:m-0 tw:[&_h2]:text-2xl tw:[&_h2]:text-foreground tw:[&_p]:m-[0.24rem_0_0]",
    "tw:[&_p]:text-muted-foreground tw:max-[760.02px]:[&_h2]:text-2xl",
  ],
  "admin-filter-card": "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[0.78rem]",
  "admin-table-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[0.78rem]",
    "tw:[&_header_h3]:m-[0_0_0.5rem] tw:[&_header_h3]:text-base",
  ],
  "admin-search-input": [
    "tw:flex tw:items-center tw:gap-[0.45rem] tw:border tw:border-solid tw:border-border tw:rounded-md",
    "tw:p-[0.35rem_0.55rem] tw:[&_svg]:text-muted-foreground tw:[&_input]:border-0 tw:[&_input]:w-full",
    "tw:[&_input]:bg-transparent",
  ],
  "admin-filter-row": "tw:mt-[0.6rem] tw:grid tw:grid-cols-[repeat(2,_minmax(0,_1fr))] tw:gap-2 tw:max-[760.02px]:grid-cols-[1fr]",
  "admin-select-wrap": [
    "tw:border tw:border-solid tw:border-border tw:rounded-md tw:p-[0_0.55rem] tw:flex tw:items-center",
    "tw:gap-[0.35rem] tw:[&_select]:h-[36px] tw:[&_select]:border-0 tw:[&_select]:w-full",
    "tw:[&_select]:bg-transparent",
  ],
  "admin-table-scroll": [
    "tw:overflow-x-auto tw:[&_table]:w-full tw:[&_table]:[border-collapse:collapse] tw:[&_table]:min-w-[860px]",
    "tw:[&_th]:p-[0.62rem_0.38rem] tw:[&_th]:text-left tw:[&_th]:border-b tw:[&_th]:border-solid",
    "tw:[&_th]:border-border tw:[&_th]:text-sm tw:[&_td]:p-[0.62rem_0.38rem] tw:[&_td]:text-left tw:[&_td]:border-b",
    "tw:[&_td]:border-solid tw:[&_td]:border-border tw:[&_td]:text-sm tw:[&_td]:text-foreground",
  ],
  "admin-bookings-empty-row": "tw:text-center! tw:text-muted-foreground!",
  "resource-dot": [
    "tw:[display:inline-block] tw:w-[7px] tw:h-[7px] tw:rounded-full tw:mr-[0.45rem] tw:[&.hourly]:bg-primary",
    "tw:[&.daily]:bg-destructive",
  ],
  "status-pill": [
    "tw:p-[0.2rem_0.5rem] tw:rounded-md tw:text-xs tw:font-semibold tw:[&.confirmed]:text-primary-foreground",
    "tw:[&.confirmed]:bg-success tw:[&.pending]:text-destructive tw:[&.pending]:bg-destructive",
  ],
  "status-tooltip-wrap": "tw:ml-[0.35rem] tw:[vertical-align:middle]",
  "admin-bookings-actions-column": "tw:text-center!",
  "admin-modal-actions": "tw:mt-4 tw:flex tw:justify-end tw:gap-2",
  "admin-bookings-pagination": "tw:p-[0_0.2rem]",
})
