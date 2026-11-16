import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "notice-compose-form": "tw:flex tw:flex-col tw:gap-4",
  "notice-compose-header": "tw:inline-flex tw:items-center tw:gap-2 tw:[&_h3]:m-0 tw:[&_h3]:text-2xl tw:[&_h3]:text-foreground",
  "notice-compose-group": [
    "tw:flex tw:flex-col tw:gap-[0.4rem] tw:[&_label]:font-semibold tw:[&_label]:text-foreground",
    "tw:[&_input]:w-full tw:[&_input]:box-border tw:[&_input]:p-3 tw:[&_textarea]:w-full tw:[&_textarea]:box-border",
    "tw:[&_textarea]:p-3 tw:[&_input::placeholder]:text-muted-foreground",
    "tw:[&_textarea::placeholder]:text-muted-foreground tw:[&_textarea]:[resize:vertical]",
    "tw:[&_textarea]:min-h-[110px]",
  ],
  "notice-compose-limit-info": "tw:text-destructive tw:text-sm tw:font-semibold",
  "notice-compose-channel": [
    "tw:flex tw:items-center tw:justify-between tw:gap-[0.8rem] tw:border tw:border-solid tw:border-border",
    "tw:rounded-xl tw:p-[0.85rem_0.9rem] tw:bg-secondary",
  ],
  "notice-compose-channel-text": [
    "tw:flex tw:items-center tw:gap-[0.6rem] tw:[&_strong]:block tw:[&_strong]:text-foreground",
    "tw:[&_strong]:text-sm tw:[&_p]:m-[0.1rem_0_0] tw:[&_p]:text-muted-foreground tw:[&_p]:text-sm",
  ],
  "notice-compose-actions": "tw:flex tw:justify-end tw:gap-[0.65rem] tw:mt-2 tw:max-[760.02px]:flex-col",
})
