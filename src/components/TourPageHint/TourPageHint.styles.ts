import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "tour-page-hint": [
    "tw:border tw:border-solid tw:border-border tw:bg-card tw:rounded-xl tw:p-[0.9rem] tw:flex tw:items-start",
    "tw:justify-between tw:gap-[0.9rem] tw:[&_h3]:m-[0.45rem_0_0.2rem] tw:[&_h3]:text-foreground tw:[&_p]:m-0",
    "tw:[&_p]:text-foreground tw:dark:border-border tw:dark:bg-secondary tw:dark:[&_h3]:text-primary-foreground",
    "tw:dark:[&_p]:text-muted-foreground tw:max-[720.02px]:flex-col",
  ],
  "tour-page-hint-chip": [
    "tw:inline-flex tw:p-[0.18rem_0.52rem] tw:rounded-full tw:[background:rgba(37,_99,_235,_0.12)] tw:text-primary",
    "tw:text-xs tw:font-bold tw:dark:[background:rgba(96,_165,_250,_0.18)] tw:dark:text-foreground",
  ],
  "tour-page-hint-actions": "tw:flex tw:flex-wrap tw:gap-[0.45rem] tw:max-[720.02px]:w-full",
})
