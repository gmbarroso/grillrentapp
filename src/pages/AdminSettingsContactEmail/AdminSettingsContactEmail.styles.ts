import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-contact-email-page": "tw:flex tw:flex-col tw:gap-[0.95rem]",
  "settings-back-link": [
    "tw:inline-flex tw:items-center tw:gap-[0.3rem] tw:no-underline tw:text-muted-foreground tw:font-semibold",
    "tw:w-[fit-content]",
  ],
  "contact-email-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-[0.95rem] tw:shadow-sm tw:flex",
    "tw:flex-col tw:gap-[0.9rem] tw:[&_>_header]:flex tw:[&_>_header]:items-center tw:[&_>_header]:justify-between",
    "tw:[&_>_header]:gap-4 tw:[&_footer]:flex tw:[&_footer]:justify-end tw:[&_footer]:gap-[0.55rem]",
  ],
  "head-left": "tw:flex tw:items-center tw:gap-[0.6rem] tw:[&_h3]:m-0 tw:[&_p]:m-[0.2rem_0_0] tw:[&_p]:text-muted-foreground",
  "settings-icon": [
    "tw:w-[32px] tw:h-[32px] tw:rounded-md tw:inline-flex tw:items-center tw:justify-center tw:[&.green]:bg-card",
    "tw:[&.green]:text-success tw:dark:[&.green]:bg-secondary tw:dark:[&.green]:text-success",
  ],
  "status-chip": [
    "tw:rounded-full tw:text-xs tw:p-[0.12rem_0.42rem] tw:border tw:border-solid tw:border-border",
    "tw:[&.disconnected]:text-destructive tw:[&.disconnected]:border-border tw:[&.disconnected]:bg-card",
    "tw:[&.connected]:text-success tw:[&.connected]:border-border tw:[&.connected]:bg-card tw:dark:border-border",
    "tw:dark:[&.disconnected]:bg-secondary tw:dark:[&.disconnected]:text-foreground",
    "tw:dark:[&.connected]:bg-secondary tw:dark:[&.connected]:text-success",
  ],
  "form-grid": [
    "tw:grid tw:grid-cols-[repeat(auto-fit,_minmax(220px,_1fr))] tw:gap-[0.7rem] tw:[&_label]:flex",
    "tw:[&_label]:flex-col tw:[&_label]:gap-[0.35rem] tw:[&_label]:text-foreground tw:[&_label]:font-semibold",
    "tw:[&_label]:text-sm tw:[&_label.full]:[grid-column:1_/_-1] tw:[&_input]:p-[0.55rem_0.65rem]",
    "tw:[&_input]:[font-family:inherit] tw:[&_textarea]:p-[0.55rem_0.65rem] tw:[&_textarea]:[font-family:inherit]",
    "tw:[&_select]:p-[0.55rem_0.65rem] tw:[&_select]:[font-family:inherit]",
  ],
  "validation-box": [
    "tw:border tw:border-solid tw:border-border tw:bg-card tw:rounded-xl tw:p-[0.6rem_0.75rem]",
    "tw:[&_strong]:text-destructive tw:[&_ul]:m-[0.35rem_0_0] tw:[&_ul]:pl-[1.1rem] tw:dark:bg-secondary",
    "tw:dark:border-border tw:dark:[&_strong]:text-foreground tw:dark:[&_li]:text-foreground",
  ],
  "email-guidance-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-secondary tw:p-[0.85rem_0.95rem] tw:[&_h3]:m-0",
    "tw:[&_h3]:text-base tw:[&_ul]:m-[0.5rem_0_0] tw:[&_ul]:pl-4 tw:[&_ul]:text-muted-foreground",
  ],
})
