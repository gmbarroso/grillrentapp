import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "custom-calendar": "tw:w-full tw:max-w-[350px] tw:bg-card tw:rounded-md tw:p-4 tw:shadow-sm tw:dark:bg-secondary",
  "calendar-header": "tw:flex tw:justify-between tw:items-center tw:mb-4",
  "month-nav-button": [
    "tw:[background:none] tw:border-0 tw:cursor-pointer tw:text-primary tw:flex tw:items-center tw:justify-center",
    "tw:p-1 tw:rounded-sm tw:[&:hover]:bg-secondary tw:dark:text-success tw:dark:[&:hover]:bg-secondary",
  ],
  "current-month": "tw:font-bold tw:text-primary tw:dark:text-success",
  "calendar-weekdays": "tw:grid tw:grid-cols-[repeat(7,_1fr)] tw:gap-1 tw:mb-2",
  "weekday": "tw:text-center tw:font-bold tw:text-xs tw:text-primary tw:p-[0.5rem_0] tw:dark:text-success",
  "calendar-grid": "tw:grid tw:grid-cols-[repeat(7,_1fr)] tw:gap-1",
  "calendar-day": [
    "tw:h-10 tw:flex tw:items-center tw:justify-center tw:cursor-pointer tw:rounded-sm tw:transition-all",
    "tw:duration-200 tw:[&:hover:not(.empty):not(.reserved):not(.out-of-range)]:bg-secondary",
    "tw:[&.empty]:[cursor:default] tw:[&.reserved]:bg-secondary tw:[&.reserved]:text-foreground",
    "tw:[&.reserved]:cursor-help tw:[&.reserved]:relative",
    "tw:[&.reserved::after]:content-[''] tw:[&.reserved::after]:absolute tw:[&.reserved::after]:top-0 tw:[&.reserved::after]:left-0",
    "tw:[&.reserved::after]:right-0 tw:[&.reserved::after]:bottom-0",
    "tw:[&.reserved::after]:[background:repeating-linear-gradient(_45deg,_rgba(0,_0,_0,_0.05),_rgba(0,_0,_0,_0.05)_5px,_rgba(0,_0,_0,_0.1)_5px,_rgba(0,_0,_0,_0.1)_10px_)]",
    "tw:[&.reserved::after]:rounded-sm tw:[&.reserved::after]:pointer-events-none",
    "tw:[&.out-of-range]:text-secondary tw:[&.out-of-range]:cursor-not-allowed tw:[&.selected]:bg-primary",
    "tw:[&.selected]:text-primary-foreground tw:dark:text-primary-foreground",
    "tw:dark:[&:hover:not(.empty):not(.reserved):not(.out-of-range)]:bg-secondary",
    "tw:dark:[&.out-of-range]:text-muted-foreground tw:dark:[&.selected]:bg-success",
    "tw:dark:[&.selected]:text-primary-foreground tw:dark:[&.reserved]:bg-secondary",
    "tw:dark:[&.reserved]:text-success",
  ],
  "calendar-reserved-dot": [
    "tw:absolute tw:top-[0.2rem] tw:right-[0.2rem] tw:w-[0.34rem] tw:h-[0.34rem] tw:rounded-full tw:bg-primary",
    "tw:z-[2] tw:pointer-events-none",
  ],
  "calendar-legend": "tw:flex tw:flex-wrap tw:gap-4 tw:mt-4 tw:text-sm tw:dark:text-primary-foreground",
  "legend-item": "tw:flex tw:items-center tw:gap-2",
  "legend-color": [
    "tw:w-[12px] tw:h-[12px] tw:rounded-sm tw:[&.available]:bg-card tw:[&.available]:border",
    "tw:[&.available]:border-solid tw:[&.available]:border-primary tw:[&.reserved]:bg-secondary",
    "tw:[&.reserved]:relative tw:[&.reserved::after]:content-[''] tw:[&.reserved::after]:absolute",
    "tw:[&.reserved::after]:top-0 tw:[&.reserved::after]:left-0 tw:[&.reserved::after]:right-0",
    "tw:[&.reserved::after]:bottom-0",
    "tw:[&.reserved::after]:[background:repeating-linear-gradient(_45deg,_rgba(0,_0,_0,_0.05),_rgba(0,_0,_0,_0.05)_2px,_rgba(0,_0,_0,_0.1)_2px,_rgba(0,_0,_0,_0.1)_4px_)]",
    "tw:[&.reserved::after]:rounded-sm tw:dark:[&.available]:bg-secondary tw:dark:[&.available]:border-border",
    "tw:dark:[&.reserved]:bg-secondary",
  ],
})
