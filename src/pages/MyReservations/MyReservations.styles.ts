import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "my-reservations-page": "tw:flex tw:flex-col tw:gap-4 tw:max-[560.02px]:gap-[0.8rem]",
  "my-reservations-booking": [
    "tw:[&_.booking-section]:mb-0 tw:[&_.booking-section]:border tw:[&_.booking-section]:border-solid",
    "tw:[&_.booking-section]:border-border tw:[&_.booking-section]:rounded-xl tw:[&_.booking-section]:shadow-none",
  ],
})
