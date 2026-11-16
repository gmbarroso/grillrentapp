import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "profile-page": "tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-[0.85rem] tw:pt-1",
  "profile-card": [
    "tw:w-[min(100%,_560px)] tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm",
    "tw:p-[1.2rem] tw:[&_header_h2]:m-[0_0_1rem] tw:[&_header_h2]:text-2xl tw:[&_header_h2]:text-foreground",
    "tw:[&_header_h2]:flex tw:[&_header_h2]:items-center tw:[&_header_h2]:gap-2 tw:[&_header_h2_svg]:text-primary",
    "tw:max-[760.02px]:w-full tw:max-[760.02px]:p-4 tw:max-[760.02px]:[&_header_h2]:text-2xl",
  ],
  "profile-form-v2": [
    "tw:flex tw:flex-col tw:gap-[0.58rem] tw:[&_label]:text-foreground tw:[&_label]:font-semibold",
    "tw:[&_label]:text-sm",
  ],
  "profile-input-wrap": [
    "tw:border tw:border-solid tw:border-border tw:rounded-md tw:bg-card tw:flex tw:items-center tw:gap-[0.45rem]",
    "tw:p-[0.1rem_0.65rem] tw:mb-[0.38rem] tw:[&_svg]:text-muted-foreground tw:[&_svg]:shrink-0 tw:[&_input]:w-full",
    "tw:[&_input]:border-0 tw:[&_input]:h-[38px] tw:[&_input]:bg-transparent tw:[&.readonly]:bg-secondary",
    "tw:[&.readonly_input]:text-muted-foreground",
  ],
  "profile-unit-row": [
    "tw:grid tw:grid-cols-[repeat(2,_minmax(0,_1fr))] tw:gap-[0.65rem] tw:max-[760.02px]:grid-cols-[1fr]",
    "tw:max-[760.02px]:gap-[0.2rem]",
  ],
})
