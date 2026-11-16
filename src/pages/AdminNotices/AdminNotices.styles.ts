import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-notices-page": "tw:flex tw:flex-col tw:m-[0_auto] tw:gap-[0.95rem]",
  "admin-page-heading": [
    "tw:[&.with-action]:flex tw:[&.with-action]:justify-between tw:[&.with-action]:items-center",
    "tw:[&.with-action]:gap-[0.85rem] tw:[&_h2]:m-0 tw:[&_h2]:text-2xl tw:[&_h2]:text-foreground",
    "tw:[&_p]:m-[0.22rem_0_0] tw:[&_p]:text-muted-foreground tw:max-[760.02px]:[&.with-action]:flex-col",
    "tw:max-[760.02px]:[&.with-action]:items-start",
  ],
  "admin-notices-modal-body": "tw:p-0 tw:max-[760.02px]:p-0",
})
