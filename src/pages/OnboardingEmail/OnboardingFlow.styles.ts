import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "onboarding-page": "tw:w-[min(560px,_100%)] tw:flex tw:items-center tw:justify-center tw:p-0 tw:bg-transparent",
  "onboarding-card": [
    "tw:w-full tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:shadow-sm tw:p-[1.2rem]",
    "tw:flex tw:flex-col tw:gap-[0.9rem] tw:[&_h1]:m-0 tw:[&_h1]:text-xl tw:[&_p]:m-0",
    "tw:[&_p]:text-muted-foreground tw:dark:border-border tw:dark:bg-card tw:dark:shadow-sm",
    "tw:dark:[&_h1]:text-foreground tw:dark:[&_p]:text-muted-foreground",
  ],
  "onboarding-brand-seu": "tw:[color:var(--color-navy)] tw:dark:text-foreground",
  "onboarding-brand-ze": "tw:[color:var(--color-green)] tw:dark:text-success",
  "onboarding-rules": "tw:m-0 tw:pl-4 tw:text-primary tw:text-sm tw:grid tw:gap-[0.2rem] tw:dark:text-muted-foreground",
  "onboarding-form": [
    "tw:flex tw:flex-col tw:gap-[0.7rem] tw:[&_label]:flex tw:[&_label]:flex-col tw:[&_label]:gap-[0.3rem]",
    "tw:[&_label]:text-sm tw:[&_label]:font-semibold tw:[&_input]:p-[0.6rem_0.7rem]",
    "tw:[&_input:focus]:[outline:2px_solid_var(--accent-primary-strong)] tw:[&_input:focus]:border-border",
    "tw:[&_input:invalid]:border-border tw:[&_input:invalid]:shadow-none tw:dark:[&_label]:text-foreground",
    "tw:dark:[&_input]:bg-secondary tw:dark:[&_input::placeholder]:text-primary",
    "tw:dark:[&_input:focus]:[outline:2px_solid_#5a83c5] tw:dark:[&_input:focus]:border-border",
    "tw:dark:[&_input:invalid]:border-border",
  ],
  "onboarding-password-wrap": [
    "tw:flex tw:items-center tw:border tw:border-solid tw:border-border tw:rounded-md tw:overflow-hidden tw:bg-card",
    "tw:[&_input]:border-0 tw:[&_input]:flex-1 tw:dark:border-border tw:dark:bg-secondary",
  ],
  "onboarding-password-toggle": "tw:border-0 tw:bg-transparent tw:text-primary tw:p-[0_0.65rem] tw:cursor-pointer tw:dark:text-primary",
  "onboarding-actions": "tw:flex tw:gap-[0.55rem] tw:justify-end",
  "onboarding-chip": [
    "tw:inline-flex tw:w-[fit-content] tw:rounded-full tw:p-[0.18rem_0.55rem] tw:text-xs tw:font-bold tw:bg-card",
    "tw:text-primary tw:dark:bg-secondary tw:dark:text-foreground",
  ],
})
