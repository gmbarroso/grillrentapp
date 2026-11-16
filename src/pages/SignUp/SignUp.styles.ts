import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "signup-page": "tw:relative tw:min-h-dvh tw:flex tw:items-center tw:justify-center tw:p-5 tw:bg-background tw:overflow-hidden",
  "signup-page-decoration": "tw:absolute tw:rounded-full tw:bg-card",
  "signup-page-decoration-top": "tw:w-[460px] tw:h-[460px] tw:right-[-160px] tw:top-[-180px]",
  "signup-page-decoration-bottom": "tw:w-[460px] tw:h-[460px] tw:left-[-220px] tw:bottom-[-260px]",
  "signup-flow": "tw:z-[1] tw:w-[min(100%,_560px)] tw:flex tw:flex-col tw:items-center tw:gap-[0.85rem]",
  "signup-brand": [
    "tw:w-[82px] tw:h-[82px] tw:rounded-xl tw:border tw:border-solid tw:border-border tw:bg-card tw:grid",
    "tw:[place-items:center] tw:shadow-sm",
  ],
  "signup-brand-mark": "tw:[transform:scale(0.56)]",
  "signup-header": [
    "tw:text-center tw:[&_h2]:m-0 tw:[&_h2]:text-foreground tw:[&_h2]:text-[2rem] tw:[&_h2]:[line-height:1.15]",
    "tw:[&_p]:m-[0.45rem_0_0] tw:[&_p]:text-muted-foreground tw:[&_p]:text-base tw:max-[560.02px]:[&_h2]:text-2xl",
  ],
  "signup-progress": [
    "tw:w-[170px] tw:grid tw:grid-cols-[repeat(3,_1fr)] tw:gap-[0.45rem] tw:[&_span]:h-[4px]",
    "tw:[&_span]:rounded-full tw:[&_span]:bg-muted tw:[&_span.active]:bg-secondary",
  ],
  "signup-card": [
    "tw:w-[min(100%,_430px)] tw:rounded-xl tw:border tw:border-solid tw:border-border tw:bg-card tw:shadow-sm",
    "tw:p-[1.2rem] tw:flex tw:flex-col tw:gap-[0.8rem] tw:max-[560.02px]:w-[min(100%,_430px)] tw:max-[560.02px]:p-4",
  ],
  "signup-field": [
    "tw:flex tw:flex-col tw:gap-[0.35rem] tw:[&_label]:text-sm tw:[&_label]:font-bold tw:[&_label]:text-foreground",
    "tw:[&_small]:text-primary tw:[&_small]:text-xs tw:[&_>_input]:w-full tw:[&_>_input]:h-[42px]",
    "tw:[&_>_input]:rounded-md tw:[&_>_input]:border tw:[&_>_input]:border-solid tw:[&_>_input]:border-border",
    "tw:[&_>_input]:bg-card tw:[&_>_input]:text-foreground tw:[&_>_input]:p-[0_0.75rem_0_2.1rem]",
    "tw:[&_>_input]:text-sm tw:[&_>_input]:box-border tw:[&_>_input]:pl-3",
    "tw:[&_>_input:focus]:[outline:2px_solid_#a6c9f2] tw:[&_>_input:focus]:border-border",
  ],
  "signup-input-wrap": [
    "tw:relative tw:flex tw:items-center tw:[&_svg]:absolute tw:[&_svg]:left-[0.72rem] tw:[&_svg]:text-primary",
    "tw:[&_input]:w-full tw:[&_input]:h-[42px] tw:[&_input]:p-[0_0.75rem_0_2.1rem] tw:[&_input]:box-border",
    "tw:[&_input:focus]:[outline:2px_solid_#a6c9f2] tw:[&_input:focus]:border-border",
  ],
  "signup-inline": "tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[0.6rem] tw:max-[560.02px]:grid-cols-[1fr]",
  "signup-input-disabled": "tw:bg-card! tw:text-primary! tw:border-border!",
  "signup-password-wrap": "tw:[&_input]:pr-20",
  "signup-password-toggle": [
    "tw:absolute tw:right-[0.55rem] tw:border-0 tw:bg-transparent tw:text-primary tw:text-xs tw:font-bold",
    "tw:cursor-pointer",
  ],
  "signup-actions": "tw:grid tw:grid-cols-[1fr_1fr] tw:gap-[0.6rem] tw:max-[560.02px]:grid-cols-[1fr]",
  "signup-primary": [
    "tw:h-[42px] tw:rounded-md tw:text-base tw:font-bold tw:flex tw:items-center tw:justify-center tw:gap-[0.4rem]",
    "tw:cursor-pointer tw:border-0 tw:bg-secondary tw:text-primary-foreground",
    "tw:[&:hover:not(:disabled)]:bg-secondary tw:[&:disabled]:cursor-not-allowed tw:[&:disabled]:opacity-75",
  ],
  "signup-secondary": [
    "tw:h-[42px] tw:rounded-md tw:text-base tw:font-bold tw:flex tw:items-center tw:justify-center tw:gap-[0.4rem]",
    "tw:cursor-pointer tw:border tw:border-solid tw:border-border tw:bg-card tw:text-primary",
  ],
  "signup-review-group": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-[0.85rem] tw:[&_h3]:m-[0_0_0.7rem]",
    "tw:[&_h3]:text-base tw:[&_h3]:text-foreground tw:[&_dl]:grid tw:[&_dl]:grid-cols-[auto_1fr]",
    "tw:[&_dl]:gap-[0.45rem_0.9rem] tw:[&_dl]:m-0 tw:[&_dt]:text-primary tw:[&_dt]:text-sm tw:[&_dd]:m-0",
    "tw:[&_dd]:text-primary tw:[&_dd]:text-right tw:[&_dd]:font-semibold tw:[&_dd]:text-sm",
    "tw:max-[560.02px]:[&_dd]:text-left",
  ],
  "signup-success-card": [
    "tw:items-center tw:text-center tw:gap-[0.9rem] tw:[&_h3]:m-0 tw:[&_h3]:text-primary tw:[&_p]:m-0",
    "tw:[&_p]:text-primary tw:[&_p]:[line-height:1.45]",
  ],
  "signup-success-icon": [
    "tw:w-[56px] tw:h-[56px] tw:rounded-full tw:bg-card tw:text-success tw:grid tw:[place-items:center] tw:text-xl",
    "tw:[font-weight:900]",
  ],
  "signup-error": "tw:m-[0.1rem_0_0] tw:text-destructive tw:text-sm tw:font-semibold",
  "signup-link-login": [
    "tw:m-[0.6rem_0_0] tw:[&_button]:border-0 tw:[&_button]:bg-transparent tw:[&_button]:text-primary",
    "tw:[&_button]:cursor-pointer tw:[&_button]:inline-flex tw:[&_button]:items-center tw:[&_button]:gap-[0.38rem]",
    "tw:[&_button]:text-base",
  ],
  "signup-caption": "tw:m-[0.25rem_0_0] tw:text-muted-foreground tw:text-sm",
})
