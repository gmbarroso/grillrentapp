import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "change-password-page": "tw:flex tw:justify-center",
  "change-password-card": [
    "tw:w-[min(560px,_100%)] tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm",
    "tw:p-4 tw:[&_h2]:m-0 tw:[&_h2]:text-foreground tw:[&_p]:m-[0.35rem_0_0.9rem] tw:[&_p]:text-muted-foreground",
  ],
  "change-password-rules": "tw:m-[0_0_0.9rem] tw:pl-4 tw:text-muted-foreground tw:text-sm tw:grid tw:gap-1",
  "change-password-form": [
    "tw:flex tw:flex-col tw:gap-3 tw:[&_label]:flex tw:[&_label]:flex-col tw:[&_label]:gap-[0.35rem]",
    "tw:[&_label]:text-foreground tw:[&_label]:text-sm tw:[&_input]:p-[0.58rem_0.65rem]",
  ],
  "change-password-input-wrap": [
    "tw:flex tw:items-center tw:border tw:border-solid tw:border-border tw:rounded-md tw:bg-card tw:overflow-hidden",
    "tw:[&_input]:border-0 tw:[&_input]:flex-1",
  ],
  "change-password-toggle": "tw:border-0 tw:bg-transparent tw:text-muted-foreground tw:cursor-pointer tw:p-[0_0.65rem]",
  "change-password-actions": "tw:flex tw:justify-end tw:gap-[0.6rem] tw:max-[760.02px]:flex-col-reverse",
})
