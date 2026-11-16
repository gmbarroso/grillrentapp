import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "loading-skeleton-container": "tw:w-full tw:min-h-[48vh] tw:flex tw:items-center tw:justify-center tw:p-5",
  "loading-skeleton-overlay": "tw:fixed tw:inset-0 tw:z-[9999] tw:bg-background tw:opacity-96 tw:[backdrop-filter:blur(2px)]",
  "loading-skeleton-card": [
    "tw:w-[min(680px,_100%)] tw:rounded-xl tw:border tw:border-solid tw:border-border tw:bg-card tw:p-4 tw:grid",
    "tw:gap-3 tw:shadow-sm",
  ],
  "loading-skeleton-inline": "tw:inline-flex tw:items-center tw:justify-center",
})
