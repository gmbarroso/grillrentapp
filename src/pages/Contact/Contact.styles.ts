import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "contact-page-v2": [
    "tw:flex tw:flex-col tw:gap-[0.95rem] tw:max-w-[640px] tw:m-[0_auto] tw:pb-[1.2rem]",
    "tw:max-[760.02px]:max-w-full",
  ],
  "contact-card-v2": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[1.2rem]",
    "tw:[&_header_h2]:m-0 tw:[&_header_h2]:text-2xl tw:[&_header_h2]:text-foreground",
    "tw:[&_header_p]:m-[0.35rem_0_1rem] tw:[&_header_p]:text-muted-foreground tw:max-[760.02px]:p-4",
    "tw:max-[760.02px]:[&_header_h2]:text-2xl",
  ],
  "contact-info-list": "tw:flex tw:flex-col tw:gap-[0.65rem]",
  "contact-info-row": [
    "tw:flex tw:items-center tw:gap-[0.65rem] tw:border tw:border-solid tw:border-border tw:rounded-xl",
    "tw:p-[0.65rem_0.8rem] tw:[&_>_span]:w-[30px] tw:[&_>_span]:h-[30px] tw:[&_>_span]:rounded-md",
    "tw:[&_>_span]:bg-secondary tw:[&_>_span]:text-primary tw:[&_>_span]:inline-flex tw:[&_>_span]:items-center",
    "tw:[&_>_span]:justify-center tw:[&_>_span]:shrink-0 tw:[&_strong]:block tw:[&_strong]:text-foreground",
    "tw:[&_strong]:mb-[0.06rem] tw:[&_p]:m-0 tw:[&_p]:text-muted-foreground tw:[&_p]:no-underline tw:[&_a]:m-0",
    "tw:[&_a]:text-muted-foreground tw:[&_a]:no-underline",
  ],
  "contact-form-v2": [
    "tw:flex tw:flex-col tw:gap-[0.4rem] tw:[&_label]:font-semibold tw:[&_label]:text-foreground",
    "tw:[&_input]:p-[0.58rem_0.68rem] tw:[&_input]:mb-[0.45rem] tw:[&_select]:p-[0.58rem_0.68rem]",
    "tw:[&_select]:mb-[0.45rem] tw:[&_textarea]:p-[0.58rem_0.68rem] tw:[&_textarea]:mb-[0.45rem]",
    "tw:[&_textarea]:[resize:vertical] tw:[&_textarea]:min-h-[120px] tw:[&_.button]:gap-[0.4rem]",
  ],
  "contact-attachment-hint": "tw:m-[-0.2rem_0_0.35rem] tw:text-sm tw:text-muted-foreground",
  "contact-attachments-grid": "tw:grid tw:grid-cols-[repeat(auto-fill,_minmax(130px,_1fr))] tw:gap-[0.6rem] tw:mb-[0.6rem]",
})
