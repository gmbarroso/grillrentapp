import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "calendar": "tw:flex tw:flex-col tw:w-full",
  "calendar-widget": [
    "tw:[&_.custom-calendar]:max-w-none tw:[&_.custom-calendar]:w-full tw:[&_.custom-calendar]:shadow-none",
    "tw:[&_.custom-calendar]:p-0 tw:[&_.custom-calendar]:bg-transparent tw:[&_.calendar-header]:mb-[0.7rem]",
    "tw:[&_.current-month]:text-foreground tw:[&_.current-month]:[text-transform:lowercase]",
    "tw:[&_.weekday]:text-muted-foreground tw:[&_.weekday]:font-medium tw:[&_.weekday]:p-[0.35rem_0]",
    "tw:[&_.weekday]:[text-transform:lowercase] tw:[&_.calendar-day]:h-[1.95rem] tw:[&_.calendar-day]:rounded-md",
    "tw:[&_.calendar-day.selected]:bg-primary tw:[&_.calendar-day.selected]:text-primary-foreground",
    "tw:[&_.calendar-legend]:mt-[0.8rem]",
  ],
})
