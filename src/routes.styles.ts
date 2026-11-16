import { createStyles } from "./lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "onboarding-shell": "tw:relative tw:min-h-dvh",
  "onboarding-shell-dashboard": "tw:pointer-events-none tw:[filter:blur(1.5px)] tw:opacity-90 tw:[transform:scale(1.002)] tw:dark:opacity-86",
  "onboarding-shell-overlay": [
    "tw:absolute tw:inset-0 tw:flex tw:items-center tw:justify-center tw:p-[0.8rem] tw:[&::before]:content-['']",
    "tw:[&::before]:absolute tw:[&::before]:inset-0 tw:[&::before]:[background:rgba(244,_246,_251,_0.18)]",
    "tw:dark:[&::before]:[background:rgba(7,_14,_28,_0.38)]",
  ],
  "onboarding-shell-modal": "tw:relative tw:z-[1] tw:w-[min(560px,_calc(100vw_-_1.6rem))] tw:flex tw:justify-center",
})
