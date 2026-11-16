import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-branding-page": "tw:flex tw:flex-col tw:gap-[0.9rem]",
  "settings-back-link": "tw:inline-flex tw:items-center tw:gap-[0.3rem] tw:no-underline tw:text-muted-foreground tw:font-semibold",
  "admin-page-heading": [
    "tw:[&_h2]:m-0 tw:[&_h2]:text-2xl tw:[&_h2]:text-foreground tw:[&_p]:m-[0.22rem_0_0]",
    "tw:[&_p]:text-muted-foreground",
  ],
  "branding-card": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[0.95rem]",
    "tw:[&_>_header]:flex tw:[&_>_header]:items-center tw:[&_>_header]:gap-[0.6rem] tw:[&_>_header_h3]:m-0",
    "tw:[&_>_header_h3]:text-foreground tw:[&_>_header_p]:m-[0.18rem_0_0] tw:[&_>_header_p]:text-muted-foreground",
    "tw:[&_footer]:mt-[0.8rem] tw:[&_footer]:flex tw:[&_footer]:justify-end tw:[&_footer]:gap-2",
    "tw:max-[760.02px]:[&_footer]:flex-col-reverse",
  ],
  "settings-icon": [
    "tw:w-[32px] tw:h-[32px] tw:rounded-md tw:inline-flex tw:items-center tw:justify-center tw:[&.blue]:bg-card",
    "tw:[&.blue]:text-primary tw:dark:[&.blue]:bg-secondary tw:dark:[&.blue]:text-foreground",
  ],
  "logo-row": "tw:m-[0.85rem_0] tw:flex tw:gap-[0.8rem] tw:border-b tw:border-solid tw:border-border tw:pb-[0.85rem]",
  "branding-form-grid": [
    "tw:grid tw:grid-cols-[repeat(2,_minmax(0,_1fr))] tw:gap-[0.55rem] tw:[&_label]:flex tw:[&_label]:flex-col",
    "tw:[&_label]:gap-1 tw:[&_label.full]:[grid-column:1_/_-1] tw:[&_label_>_span]:inline-flex",
    "tw:[&_label_>_span]:items-center tw:[&_label_>_span]:gap-[0.3rem] tw:[&_label_>_span]:text-foreground",
    "tw:[&_label_>_span]:font-semibold tw:[&_input]:p-[0.55rem_0.65rem] tw:[&_textarea]:p-[0.55rem_0.65rem]",
    "tw:max-[760.02px]:grid-cols-[1fr] tw:[&_small]:text-muted-foreground",
    "tw:[&_.branding-field-error]:text-destructive tw:[&_input[aria-invalid=\"true\"]]:border-destructive",
  ],
})
