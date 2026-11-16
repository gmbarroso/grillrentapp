import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "page-skeleton": "tw:flex tw:flex-col tw:gap-[0.9rem]",
  "page-skeleton-admin": "tw:w-full",
  "page-skeleton-profile": "tw:max-w-[720px] tw:m-[0_auto]",
  "page-skeleton-header": [
    "tw:flex tw:items-center tw:justify-between tw:gap-[0.7rem] tw:max-[760.02px]:flex-col",
    "tw:max-[760.02px]:items-start",
  ],
  "page-skeleton-heading": "tw:flex tw:flex-col tw:gap-[0.45rem]",
  "page-skeleton-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-[0.9rem] tw:flex tw:flex-col",
    "tw:gap-[0.65rem]",
  ],
  "page-skeleton-filters": "tw:grid tw:grid-cols-[1fr_auto] tw:gap-[0.6rem] tw:items-center tw:max-[760.02px]:grid-cols-[1fr]",
  "page-skeleton-table": "tw:gap-[0.8rem]",
  "page-skeleton-table-grid": "tw:grid tw:gap-[0.6rem] tw:items-center",
  "page-skeleton-table-rows": "tw:flex tw:flex-col tw:gap-[0.55rem]",
  "page-skeleton-grid": "tw:grid tw:grid-cols-[repeat(auto-fit,_minmax(240px,_1fr))] tw:gap-3",
  "page-skeleton-row": "tw:flex tw:items-center tw:gap-[0.6rem]",
  "page-skeleton-stack": "tw:flex tw:flex-col tw:gap-[0.35rem]",
  "page-skeleton-form": "tw:grid tw:grid-cols-[repeat(auto-fit,_minmax(220px,_1fr))] tw:gap-[0.7rem] tw:max-[760.02px]:grid-cols-[1fr]",
  "page-skeleton-form-field": "tw:flex tw:flex-col tw:gap-[0.38rem]",
  "page-skeleton-actions": "tw:flex tw:gap-[0.55rem] tw:max-[760.02px]:flex-col",
  "page-skeleton-actions-end": "tw:justify-end",
  "page-skeleton-list": "tw:flex tw:flex-col tw:gap-3",
  "page-skeleton-list-item": "tw:gap-2",
  "page-skeleton-stats": "tw:grid tw:grid-cols-[repeat(auto-fit,_minmax(140px,_1fr))] tw:gap-[0.65rem]",
  "scheduler-loading-skeleton": "tw:flex tw:flex-col tw:gap-[0.55rem]",
  "scheduler-loading-row": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-[0.55rem_0.65rem] tw:flex",
    "tw:items-center tw:justify-between tw:gap-[0.7rem]",
  ],
})
