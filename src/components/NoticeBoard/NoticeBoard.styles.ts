import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "notice-board": "tw:mb-[1.2rem]",
  "notices-container": "tw:flex tw:flex-col tw:gap-[0.95rem]",
  "notice-item": "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:p-4 tw:bg-card tw:shadow-sm",
  "notice-header": "tw:flex tw:justify-between tw:items-start tw:gap-[0.8rem] tw:mb-[0.7rem] tw:max-[760.02px]:flex-col",
  "notice-heading": "tw:flex tw:items-start tw:gap-[0.65rem] tw:min-w-0",
  "notice-icon-box": [
    "tw:w-[30px] tw:h-[30px] tw:rounded-md tw:bg-secondary tw:text-primary tw:inline-flex tw:items-center",
    "tw:justify-center tw:shrink-0",
  ],
  "notice-title-wrap": "tw:min-w-0",
  "notice-title-line": "tw:inline-flex tw:items-center tw:gap-[0.4rem] tw:flex-wrap",
  "notice-title": "tw:m-0 tw:text-foreground tw:text-base",
  "notice-new-chip": [
    "tw:inline-flex tw:items-center tw:justify-center tw:p-[0.08rem_0.42rem] tw:rounded-full tw:border",
    "tw:border-solid tw:border-border tw:bg-card tw:text-destructive tw:text-xs tw:font-bold tw:uppercase",
    "tw:[letter-spacing:0.02em] tw:[&.fade-out]:animate-none",
  ],
  "notice-subtitle": "tw:mt-[0.08rem] tw:text-muted-foreground tw:text-sm",
  "notice-header-right": "tw:flex tw:items-center tw:gap-2 tw:max-[760.02px]:w-full tw:max-[760.02px]:justify-end",
  "notice-channel-chip": [
    "tw:border tw:border-solid tw:border-border tw:rounded-md tw:p-[0.2rem_0.46rem] tw:text-xs",
    "tw:text-muted-foreground tw:inline-flex tw:items-center tw:gap-1",
  ],
  "notice-whatsapp-status": [
    "tw:rounded-md tw:p-[0.2rem_0.46rem] tw:text-xs tw:border tw:border-solid tw:border-transparent",
    "tw:whitespace-nowrap",
  ],
  "notice-whatsapp-status-sent": "tw:bg-card tw:text-success tw:border-border",
  "notice-whatsapp-status-pending": "tw:bg-card tw:text-destructive tw:border-border",
  "notice-whatsapp-status-retrying": "tw:bg-card tw:text-destructive tw:border-border",
  "notice-whatsapp-status-failed": "tw:bg-card tw:text-destructive tw:border-border",
  "notice-whatsapp-status-skipped": "tw:bg-card tw:text-muted-foreground tw:border-border",
  "notice-content": "tw:mb-[0.9rem] tw:text-muted-foreground tw:[white-space:pre-wrap] tw:[line-height:1.45]",
  "notice-footer": [
    "tw:flex tw:justify-between tw:gap-2 tw:border-t tw:border-solid tw:border-border tw:pt-[0.55rem] tw:text-sm",
    "tw:text-muted-foreground",
  ],
  "notice-author": "tw:font-medium",
  "notice-actions": "tw:flex tw:gap-2",
  "edit-button": "tw:bg-transparent tw:border-0 tw:p-0 tw:cursor-pointer tw:text-primary",
  "delete-button": "tw:bg-transparent tw:border-0 tw:p-0 tw:cursor-pointer tw:text-destructive",
  "notice-board-pagination": "tw:mt-4 tw:max-[760.02px]:w-full",
  "no-notices-message": [
    "tw:text-center tw:p-8 tw:border tw:border-solid tw:border-border tw:rounded-xl tw:text-muted-foreground",
    "tw:bg-card",
  ],
  "modal-actions": "tw:flex tw:justify-end tw:gap-2 tw:mt-4",
})
