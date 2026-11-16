import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "notices-page": "tw:w-full tw:m-[0_auto] tw:p-0 tw:flex tw:flex-col tw:gap-[0.9rem] tw:max-[900.02px]:max-w-full",
  "notices-page-header": [
    "tw:[&_h1]:m-0 tw:[&_h1]:text-[1.9rem] tw:[&_h1]:text-foreground tw:[&_p]:m-[0.2rem_0_0]",
    "tw:[&_p]:text-muted-foreground tw:[&_p]:text-base tw:max-[900.02px]:[&_h1]:text-2xl",
  ],
})
