import { authBackground } from "../../components/auth/auth.styles"
import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "forgot-password-page": [
    authBackground,
    "tw:min-h-[100dvh] tw:grid tw:[place-items:center] tw:p-5",
  ],
  "forgot-password-inner": "tw:w-[min(440px,_100%)] tw:m-[0_auto] tw:flex tw:flex-col tw:items-center",
  "forgot-password-brand-wrap": "tw:mb-4 tw:flex tw:justify-center",
  "forgot-password-form": [
    "tw:flex tw:flex-col tw:gap-3 tw:[&_.button]:rounded-xl tw:[&_.button]:p-[0.72rem_0.8rem]",
    "tw:[&_.button]:text-sm",
  ],
  "forgot-password-field": [
    "tw:flex tw:flex-col tw:gap-[0.35rem] tw:[&_label]:text-sm tw:[&_label]:text-primary",
    "tw:[&_input]:p-[0.65rem_0.75rem] tw:[&_input::placeholder]:text-primary",
    "tw:[&_input:focus]:[outline:2px_solid_#a6c9f2] tw:[&_input:focus]:border-border",
    "tw:[&_small]:text-muted-foreground tw:[&_small]:text-xs tw:dark:[&_label]:text-foreground",
    "tw:dark:[&_input]:bg-secondary tw:dark:[&_input]:text-primary-foreground",
    "tw:dark:[&_input::placeholder]:text-primary tw:dark:[&_input:focus]:[outline:2px_solid_#5a83c5]",
    "tw:dark:[&_input:focus]:border-border tw:dark:[&_small]:text-primary",
  ],
  "forgot-password-input-slug": "tw:uppercase",
  "forgot-password-input-wrap": [
    "tw:flex tw:items-center tw:border tw:border-solid tw:border-border tw:rounded-xl tw:overflow-hidden tw:bg-card",
    "tw:[&_input]:border-0 tw:[&_input]:flex-1 tw:dark:border-border tw:dark:bg-secondary",
    "tw:dark:[&_input]:bg-secondary tw:dark:[&_input]:text-primary-foreground",
  ],
  "forgot-password-toggle": "tw:border-0 tw:bg-transparent tw:text-primary tw:p-[0_0.65rem] tw:cursor-pointer tw:dark:text-primary",
})
