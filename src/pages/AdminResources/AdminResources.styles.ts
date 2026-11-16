import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-resources-page": "tw:flex tw:flex-col tw:gap-[0.95rem]",
  "admin-page-heading": [
    "tw:[&_h2]:m-0 tw:[&_h2]:text-2xl tw:[&_h2]:text-foreground tw:[&_p]:m-[0.24rem_0_0]",
    "tw:[&_p]:text-muted-foreground tw:[&.with-action]:flex tw:[&.with-action]:justify-between",
    "tw:[&.with-action]:items-center tw:[&.with-action]:gap-[0.8rem] tw:max-[760.02px]:[&.with-action]:items-start",
    "tw:max-[760.02px]:[&.with-action]:flex-col tw:max-[760.02px]:[&_h2]:text-2xl",
  ],
  "resources-grid": "tw:grid tw:grid-cols-[repeat(auto-fit,_minmax(280px,_1fr))] tw:gap-[0.7rem]",
  "resource-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-3 tw:[&_header]:flex",
    "tw:[&_header]:items-start tw:[&_header]:justify-between tw:[&_header]:gap-2 tw:[&_header_small]:border",
    "tw:[&_header_small]:border-solid tw:[&_header_small]:border-border tw:[&_header_small]:rounded-full",
    "tw:[&_header_small]:p-[0.18rem_0.48rem] tw:[&_header_small]:text-muted-foreground tw:[&_header_small]:text-xs",
  ],
  "resource-title-block": [
    "tw:flex tw:gap-[0.55rem] tw:items-center tw:[&_h3]:m-0 tw:[&_h3]:text-base tw:[&_h3]:text-foreground",
    "tw:[&_p]:m-[0.06rem_0_0] tw:[&_p]:text-muted-foreground tw:[&_p]:[text-transform:lowercase]",
  ],
  "resource-icon-box": [
    "tw:w-[30px] tw:h-[30px] tw:rounded-md tw:bg-secondary tw:text-primary tw:inline-flex tw:items-center",
    "tw:justify-center",
  ],
  "resource-description": "tw:text-muted-foreground tw:m-[0.75rem_0] tw:border-b tw:border-solid tw:border-border tw:pb-3",
  "resource-modal": [
    "tw:flex tw:flex-col tw:gap-[0.4rem] tw:[&_h3]:m-[0_0_1rem] tw:[&_h3]:text-xl tw:[&_h3]:text-foreground",
    "tw:[&_label]:flex tw:[&_label]:flex-col tw:[&_label]:gap-[0.35rem] tw:[&_label]:text-foreground",
    "tw:[&_label]:text-sm tw:[&_label]:mb-[0.8rem] tw:[&_input]:box-border tw:[&_input]:w-full",
    "tw:[&_input]:max-w-full tw:[&_input]:p-[0.58rem_0.65rem] tw:[&_select]:box-border tw:[&_select]:w-full",
    "tw:[&_select]:max-w-full tw:[&_select]:p-[0.58rem_0.65rem] tw:[&_textarea]:box-border tw:[&_textarea]:w-full",
    "tw:[&_textarea]:max-w-full tw:[&_textarea]:p-[0.58rem_0.65rem] tw:[&_textarea]:block",
    "tw:[&_textarea]:min-h-[100px] tw:[&_textarea]:[resize:vertical] tw:[&_textarea]:overflow-auto",
  ],
  "resource-modal-grid": "tw:grid tw:grid-cols-[1fr_1fr] tw:[align-items:start] tw:gap-[0.8rem] tw:max-[760.02px]:grid-cols-[1fr]",
  "description-counter": "tw:block tw:mt-[-0.35rem] tw:mb-[0.6rem] tw:text-muted-foreground",
  "resource-modal-actions": "tw:flex tw:justify-end tw:gap-[0.6rem] tw:max-[760.02px]:flex-col-reverse",
})
